#!/usr/bin/env bash
# Clones ACE-Step-1.5, applies Remiqora's small patch on top (see
# external/patches/README.md) and runs 'uv sync' for it; installs YuE2
# (audiocpp_server) from audio.cpp's own prebuilt macOS/Metal release - no
# compiler needed, see the --from-source flag below for the alternative;
# sets up a Demucs (stem separation) uv project in external/Demucs and the
# Stable Audio 3 server environment (external/sa3-server); and writes
# backend/.env with all of the above plus an auto-detected FFMPEG_BIN_DIR.
# Stable Audio 3 weights are downloaded from the app (its Stable Audio 3
# page), or here with --stable-audio-models=small-music,small-sfx.
# Album covers (stable-diffusion.cpp's sd-server + the Z-Image Turbo weights,
# ~9.5 GB, into external/sdcpp) are installed too; --skip-covers leaves
# them out (the app's Models page can install them later).
# ACE Music V1 Flash (~12 GB, Apple Silicon, runs on MLX) is optional: the
# script asks; --ace-music installs it without asking, --skip-ace-music never
# asks (or ACE_MUSIC=1 / ACE_MUSIC=0).
#
# Windows equivalent: setup_models.ps1 (which always builds audio.cpp from
# source, CUDA backend, since there's no prebuilt CUDA release - and routes
# Demucs's torch at PyTorch's cu128 wheel index, not needed here since
# ACE-Step-1.5's own pyproject.toml already resolves a plain, MPS-capable
# torch wheel from PyPI on darwin/arm64, same as the plain "torch"
# dependency in the Demucs project below).
#
# Re-run any time - every step is idempotent (skips work that is already done).
set -euo pipefail
# uv gives up on a download that stalls for 30 s; a slow line reaches that on the larger wheels.
export UV_HTTP_TIMEOUT="${UV_HTTP_TIMEOUT:-300}"

if [[ "$(uname -s)" != "Darwin" ]]; then
    echo "This script is for macOS. Use setup_models.ps1 on Windows." >&2
    exit 1
fi
if [[ "$(uname -m)" != "arm64" ]]; then
    echo "This script's prebuilt YuE2 download is Apple Silicon (arm64) only." >&2
    echo "On Intel Macs, pass --from-source (needs full Xcode - see setup_prereqs.sh)." >&2
fi

SKIP_BUILD=0
SKIP_WEIGHTS=0
FROM_SOURCE=0
SKIP_COVERS=0
STABLE_AUDIO_MODELS=""
ACE_MUSIC_FLAG=""
for arg in "$@"; do
    case "$arg" in
        --skip-build) SKIP_BUILD=1 ;;
        --skip-weights) SKIP_WEIGHTS=1 ;;
        --from-source) FROM_SOURCE=1 ;;
        --skip-covers) SKIP_COVERS=1 ;;
        --stable-audio-models=*) STABLE_AUDIO_MODELS="${arg#*=}" ;;
        --ace-music) ACE_MUSIC_FLAG=1 ;;
        --skip-ace-music) ACE_MUSIC_FLAG=0 ;;
        *)
            echo "Unknown option: $arg (expected --skip-build / --skip-weights / --from-source / --skip-covers / --stable-audio-models=a,b / --ace-music / --skip-ace-music)" >&2
            exit 1
            ;;
    esac
done

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXTERNAL_DIR="$ROOT/external"
# Resumed and checked downloads, from a mirror when the official site cannot
# be reached. REMIQORA_DOWNLOAD_SOURCE: auto (default), official (never a
# mirror) or mirror (mirrors first); the mirrors themselves are listed in
# backend/app/download_mirrors.json.
FETCHER="$ROOT/backend/app/fetcher.py"
PATCHES_DIR="$EXTERNAL_DIR/patches"

# Homebrew's python@3.12 is keg-only - it lands on PATH as "python3.12", not
# as the unversioned "python3" (which stays whatever the system default is,
# e.g. Apple's own 3.9). Prefer the Homebrew one when present.
PYTHON_BIN="python3"
command -v python3.12 >/dev/null 2>&1 && PYTHON_BIN="python3.12"

# A Python new enough for the downloader (Apple's own is 3.9).
have_python() { "$PYTHON_BIN" -I -c 'import sys; sys.exit(sys.version_info < (3, 9))' >/dev/null 2>&1; }

step() { echo ""; echo "== $1 =="; }

assert_command() {
    if ! command -v "$1" >/dev/null 2>&1; then
        echo "[MISSING] '$1' is not on PATH. $2"
        return 1
    fi
    return 0
}

# xcrun itself ships with the standalone Command Line Tools, but the Metal
# shader compiler it dispatches to does not - that one only exists inside
# full Xcode.app (from the App Store), so a bare `command -v xcrun` check
# passes even on a machine that can't actually build audio.cpp's Metal
# backend. Check for the compiler xcrun would resolve instead.
assert_metal_toolchain() {
    if xcrun -f metal >/dev/null 2>&1; then
        return 0
    fi
    echo "[MISSING] Metal shader compiler not found (only Command Line Tools are installed)."
    echo "  1. Install full Xcode from the App Store: https://apps.apple.com/app/xcode/id497799835"
    echo "  2. sudo xcode-select -s /Applications/Xcode.app/Contents/Developer"
    echo "  3. Re-run ./setup_models.sh"
    return 1
}

find_ffmpeg_bin_dir() {
    if command -v ffmpeg >/dev/null 2>&1; then
        dirname "$(command -v ffmpeg)"
    fi
}

# Clones $2 into external/$1 (if not already there), checks out the pinned
# ref $3, and applies patch file $4 (if any) - once, tracked by a marker
# file so re-running this script doesn't try to re-apply an already-applied
# patch. Prints the resulting checkout dir on stdout.
#
# Every fallible step below is checked explicitly with "|| return 1" rather
# than relying on the script's own "set -e" to abort on failure: this
# function's callers capture its stdout via "$(...)" command substitution,
# and bash only applies "set -e" inside a command substitution if
# "shopt -s inherit_errexit" is active (bash >=4.4) - macOS's own /bin/bash
# is the ancient 3.2 and doesn't have it, so without explicit checks here a
# failed "git apply" would be silently swallowed and the marker file would
# still get written, marking a never-actually-patched checkout as done.
init_repo() {
    local dir_name="$1" repo_url="$2" ref_name="$3" patch_file="$4"
    local dir="$EXTERNAL_DIR/$dir_name"
    if [[ ! -d "$dir" ]]; then
        echo "Cloning $repo_url ..." >&2
        git clone "$repo_url" "$dir" >&2 || return 1
    fi

    local marker_file="$dir/.remiqora-setup-done"
    if [[ ! -f "$marker_file" ]]; then
        (
            cd "$dir" || exit 1
            echo "Checking out $ref_name ..." >&2
            if ! git checkout "$ref_name" >&2 2>/dev/null; then
                # Pinned commit isn't reachable yet (e.g. history was
                # rewritten upstream since this ref was pinned) - fetch
                # everything and retry once.
                git fetch origin >&2 || exit 1
                git checkout "$ref_name" >&2 || exit 1
            fi
            if [[ -n "$patch_file" ]]; then
                echo "Applying $(basename "$patch_file") ..." >&2
                git apply --whitespace=nowarn "$patch_file" || exit 1
            fi
            touch "$marker_file"
        ) || return 1
    else
        echo "Already checked out and patched, skipping." >&2
    fi
    echo "$dir"
}

step "ACE-Step-1.5"
ACE_DIR=$(init_repo "ACE-Step-1.5" "https://github.com/ace-step/ACE-Step-1.5.git" "ca1e85f" "$PATCHES_DIR/ace-step.patch") || {
    echo "[ERROR] ACE-Step-1.5 checkout/patch failed - see output above." >&2
    exit 1
}

if assert_command uv "Install it from https://docs.astral.sh/uv/getting-started/installation/"; then
    (
        cd "$ACE_DIR"
        echo "Running 'uv sync' (pulls the MPS-capable torch build for Apple Silicon, can take a while) ..."
        uv sync
    )
else
    echo "Skipped 'uv sync' - install uv and re-run this script."
fi

step "audio.cpp (YuE2)"

# Pinned like the git commit Windows builds from source, so "it worked on my
# machine" doesn't silently drift - bump both together when updating.
# Verified by hand (downloaded and `shasum -a 256`'d) against the asset
# published at this URL; audiocpp_server from this archive was smoke-tested
# loading real yue2/muscriptor GGUF weights through the exact
# POST /v1/models/load body config.py's yue2_specs()/MUSCRIPTOR_* send.
AUDIOCPP_RELEASE_TAG="v0.9.6"
AUDIOCPP_RELEASE_ASSET="audio-${AUDIOCPP_RELEASE_TAG}-bin-macos-arm64-metal.tar.gz"
AUDIOCPP_RELEASE_URL="https://github.com/0xShug0/audio.cpp/releases/download/${AUDIOCPP_RELEASE_TAG}/${AUDIOCPP_RELEASE_ASSET}"
AUDIOCPP_RELEASE_SHA256="11848bf10d1142f18ec852051ff8dcd90c12b65b95e6f902b487bae565e3dfe0"

AUDIOCPP_DIR="$EXTERNAL_DIR/audio.cpp"

install_prebuilt_yue2() {
    local marker_file="$AUDIOCPP_DIR/.remiqora-release-${AUDIOCPP_RELEASE_TAG}.done"
    if [[ -f "$marker_file" ]]; then
        echo "Already installed ($AUDIOCPP_RELEASE_TAG), skipping."
        return 0
    fi
    if ! assert_command curl "Install it (should ship with macOS already)."; then
        return 1
    fi
    mkdir -p "$AUDIOCPP_DIR"
    local tmp_dir
    tmp_dir=$(mktemp -d)
    # shellcheck disable=SC2064
    trap "rm -rf '$tmp_dir'" RETURN

    echo "Downloading $AUDIOCPP_RELEASE_ASSET (no compiler needed - see --from-source to build instead) ..."
    if have_python; then
        # kept outside tmp_dir until it is whole, so that the next run goes on from there
        "$PYTHON_BIN" -I "$FETCHER" file --url "$AUDIOCPP_RELEASE_URL" --out "$AUDIOCPP_DIR/$AUDIOCPP_RELEASE_ASSET" \
            --sha256 "$AUDIOCPP_RELEASE_SHA256" || return 1
        mv "$AUDIOCPP_DIR/$AUDIOCPP_RELEASE_ASSET" "$tmp_dir/audiocpp.tar.gz" || return 1
    else
        curl -fL -o "$tmp_dir/audiocpp.tar.gz" "$AUDIOCPP_RELEASE_URL" || return 1
    fi

    local actual_sha256
    actual_sha256=$(shasum -a 256 "$tmp_dir/audiocpp.tar.gz" | awk '{print $1}')
    if [[ "$actual_sha256" != "$AUDIOCPP_RELEASE_SHA256" ]]; then
        echo "[ERROR] sha256 mismatch for $AUDIOCPP_RELEASE_ASSET" >&2
        echo "  expected $AUDIOCPP_RELEASE_SHA256" >&2
        echo "  got      $actual_sha256" >&2
        return 1
    fi

    tar xzf "$tmp_dir/audiocpp.tar.gz" -C "$tmp_dir"
    mkdir -p "$AUDIOCPP_DIR/build/macos-metal-release/bin"
    cp "$tmp_dir/audiocpp_server" "$AUDIOCPP_DIR/build/macos-metal-release/bin/"
    chmod +x "$AUDIOCPP_DIR/build/macos-metal-release/bin/audiocpp_server"
    # tools/model_manager_v2.py (weight downloader) and model_specs/ (what
    # it downloads) - same layout the git checkout has, so the weights step
    # below and config.py's YUE2_DIR-relative paths work unmodified.
    rm -rf "$AUDIOCPP_DIR/tools" "$AUDIOCPP_DIR/model_specs"
    cp -R "$tmp_dir/tools" "$AUDIOCPP_DIR/tools"
    cp -R "$tmp_dir/model_specs" "$AUDIOCPP_DIR/model_specs"
    touch "$marker_file"
    echo "Installed audiocpp_server $AUDIOCPP_RELEASE_TAG (prebuilt, Metal)."
}

build_from_source_yue2() {
    # No patch needed here - see external/patches/README.md. dev is a moving
    # branch upstream and gets rebased/force-pushed occasionally; if this
    # exact commit 404s, bump it to a current dev commit (same pin used by
    # setup_models.ps1).
    init_repo "audio.cpp" "https://github.com/0xShug0/audio.cpp.git" "04a37f2" "" >/dev/null

    local have_cmake=1
    assert_command cmake "Install it via ./setup_prereqs.sh (brew install cmake)." || have_cmake=0
    local have_metal=1
    assert_metal_toolchain || have_metal=0
    if [[ "$have_cmake" == "1" && "$have_metal" == "1" ]]; then
        (
            cd "$AUDIOCPP_DIR"
            echo "Building audiocpp_server (Metal release, yue2+sheetsage2+muscriptor+supertonic) ..."
            chmod +x scripts/build_metal.sh
            ./scripts/build_metal.sh \
                --model-set custom --models "yue2,sheetsage2,muscriptor,supertonic" \
                --native-model-manager \
                --target audiocpp_server
        )
    else
        echo "Skipped native build - install the missing tools above, then re-run:"
        echo "  ./setup_models.sh --from-source (or run the build manually per external/audio.cpp/README.md)"
    fi
}

if [[ "$SKIP_BUILD" == "1" ]]; then
    echo "Skipping YuE2 engine setup (--skip-build passed)."
elif [[ "$FROM_SOURCE" == "1" ]]; then
    build_from_source_yue2
else
    install_prebuilt_yue2
fi

if [[ "$SKIP_WEIGHTS" == "1" ]]; then
    step "YuE2/SheetSage2/MuScriptor weights"
    echo "Skipping weight downloads (--skip-weights passed)."
elif assert_command "$PYTHON_BIN" "Install Python 3 and put it on PATH."; then
    step "YuE2/SheetSage2/MuScriptor weights (~10 GB total)"
    (
        cd "$AUDIOCPP_DIR"
        for pkg in yue2_main_q8_0 yue2_main_q4_0 yue2_vae_f16 sheetsage2_orig muscriptor_small_f32; do
            echo "Installing $pkg ..."
            # the engine's model manager with a download that is resumed
            "$PYTHON_BIN" -I "$FETCHER" yue2 "$pkg"
        done
    )
else
    echo "Skipped weight downloads - install Python and re-run this script."
fi
# ACE-Step's own checkpoints (acestep-v15-sft, LM, VAE, ...) are not fetched
# here - acestep-api downloads them itself via HuggingFace/ModelScope on its
# first request, the same way its Gradio UI does.

step "Demucs (stem separation)"
# Not an upstream repo to clone - just a throwaway uv project with the
# `demucs` PyPI package installed into it. Unlike setup_models.ps1's
# version of this project file, "torch" isn't routed at a CUDA wheel index
# here - the plain PyPI wheel already resolved for ACE-Step-1.5 above is
# MPS-capable on darwin/arm64, no special index needed.
# `numpy` is listed explicitly: demucs imports it directly (see
# demucs/transformer.py) but its own package metadata doesn't declare it as
# a dependency, so it's otherwise missing and demucs fails to import.
DEMUCS_DIR="$EXTERNAL_DIR/Demucs"
mkdir -p "$DEMUCS_DIR"
DEMUCS_PROJECT_FILE="$DEMUCS_DIR/pyproject.toml"
if [[ ! -f "$DEMUCS_PROJECT_FILE" ]]; then
    echo "Writing $DEMUCS_PROJECT_FILE ..."
    cat > "$DEMUCS_PROJECT_FILE" <<'EOF'
[project]
name = "demucs-runner"
version = "0.1.0"
requires-python = ">=3.11,<3.13"
dependencies = [
    "demucs>=4.0.1",
    "numpy>=1.26.4",
    "torch>=2.11.0",
]

[tool.uv]
package = false
EOF
fi

if assert_command uv "Install it from https://docs.astral.sh/uv/getting-started/installation/"; then
    (
        cd "$DEMUCS_DIR"
        echo "Running 'uv sync' for Demucs (pulls the MPS-capable torch build, can take a while) ..."
        uv sync
    )
else
    echo "Skipped Demucs 'uv sync' - install uv and re-run this script."
fi

step "Stable Audio 3 (sa3-server)"
# Our own small HTTP server around Stability's stable-audio-3 package; the uv project is
# tracked in the repository (external/sa3-server), so only "uv sync" runs here. On a Mac
# only the small checkpoints run (medium needs CUDA + Flash Attention).
# The weights go to the Hugging Face cache. The easy way is the app: the Stable Audio 3 page
# lists the checkpoints with a Download button and takes a Hugging Face token. Here they are
# fetched only when asked for with --stable-audio-models. small-music and small-sfx are gated:
# accept the licence on their huggingface.co pages first and save a token, either in the app
# or with "external/sa3-server/.venv/bin/hf auth login". The -base ones are open.
STABLE_AUDIO_DIR="$EXTERNAL_DIR/sa3-server"
if [[ ! -f "$STABLE_AUDIO_DIR/pyproject.toml" ]]; then
    echo "external/sa3-server is missing from this checkout - skipping Stable Audio 3."
elif assert_command uv "Install it from https://docs.astral.sh/uv/getting-started/installation/"; then
    (
        cd "$STABLE_AUDIO_DIR"
        echo "Running 'uv sync' for sa3-server (can take a while) ..."
        uv sync
        if [[ -n "$STABLE_AUDIO_MODELS" ]]; then
            for model in ${STABLE_AUDIO_MODELS//,/ }; do
                echo "Downloading the Stable Audio 3 checkpoint '$model' ..."
                .venv/bin/python -m sa3_server.download "$model"                     || echo "Could not download '$model' (see the error above). Download it later from the app's Stable Audio 3 page."
            done
        else
            echo "Weights: download them from the app (Stable Audio 3 page), or re-run with --stable-audio-models=small-music,small-sfx."
        fi
    )
else
    echo "Skipped sa3-server 'uv sync' - install uv and re-run this script."
fi

step "Prompt assistant"
# A local language model that writes each engine's prompt from an idea (external/prompt-assistant, run in
# place). Its model is downloaded from the app's Models page, or here with
# PROMPT_ASSISTANT_MODEL=Qwen/Qwen3.5-2B ./setup_models.sh
ASSISTANT_DIR="$EXTERNAL_DIR/prompt-assistant"
if [[ ! -f "$ASSISTANT_DIR/pyproject.toml" ]]; then
    echo "external/prompt-assistant is missing from this checkout - skipping the prompt assistant."
elif assert_command uv "Install it from https://docs.astral.sh/uv/getting-started/installation/"; then
    (
        cd "$ASSISTANT_DIR"
        uv sync
        if [[ -n "${PROMPT_ASSISTANT_MODEL:-}" ]]; then
            .venv/bin/python -m prompt_assistant.download "$PROMPT_ASSISTANT_MODEL"
        fi
    )
else
    echo "Skipped the prompt assistant's 'uv sync' - install uv and re-run this script."
fi

step "Album covers: stable-diffusion.cpp + Z-Image Turbo (~9.5 GB)"
# stable-diffusion.cpp's prebuilt macOS arm64 sd-server and the Z-Image Turbo
# weights, in the layout the backend reads (SDCPP_DIR/bin, SDCPP_DIR/models;
# SDCPP_DIR defaults to external/sdcpp, so backend/.env needs no line for it).
# The same release and files as backend/app/engine_parts.py (SDCPP_RELEASE,
# _SDCPP_ZIPS, COVER_FILES) and desktop/manifest.json ("cover") - bump them
# together. A failure here only warns: the rest of the install goes on and
# the app's Models page can fetch what is missing.
SDCPP_RELEASE="master-1106-532d2c1"
SDCPP_ZIP="sd-master-532d2c1-bin-Darwin-macOS-26.7.2-arm64.zip"
SDCPP_ZIP_BYTES=38331254
SDCPP_ZIP_SHA256="8146d6ffc75f8ff8f64b62a80fffee8fb714ab65e368e202084135fa07cc6f36"
SDCPP_DIR="$EXTERNAL_DIR/sdcpp"

file_bytes() { if [[ -f "$1" ]]; then wc -c < "$1" | tr -d ' '; else echo 0; fi; }

# fetch_pinned url path bytes sha256: backend/app/fetcher.py, or without
# Python curl with retries, resuming a half download (-C -), then the sha256;
# a file that does not match is removed.
fetch_pinned() {
    local url="$1" path="$2" bytes="$3" sha256="$4" actual
    if [[ "$(file_bytes "$path")" != "$bytes" ]]; then
        echo "Downloading $(basename "$path") ($(( bytes / 1000000 )) MB) ..."
        if have_python; then
            # what an earlier run of this script left half way
            if [[ -f "$path" && ! -f "$path.part" ]] && (( $(file_bytes "$path") < bytes )); then mv "$path" "$path.part"; fi
            "$PYTHON_BIN" -I "$FETCHER" file --url "$url" --out "$path" --bytes "$bytes" --sha256 "$sha256" || return 1
        elif ! curl -fL --retry 3 --retry-delay 5 -C - -o "$path" "$url"; then
            echo "[WARN] Could not download $(basename "$path")."
            return 1
        fi
    fi
    actual=$(shasum -a 256 "$path" | awk '{print $1}')
    if [[ "$actual" != "$sha256" ]]; then
        rm -f "$path"
        echo "[WARN] sha256 mismatch for $(basename "$path") (removed): expected $sha256, got $actual"
        return 1
    fi
}

# fetch_weight name bytes sha256 url: skipped when already there with the
# right size (a dev box may point external/sdcpp at a shared folder).
fetch_weight() {
    local path="$SDCPP_DIR/models/$1"
    if [[ "$(file_bytes "$path")" == "$2" ]]; then
        echo "Already in place: $1"
        return 0
    fi
    fetch_pinned "$4" "$path" "$2" "$3"
}

# Unpacks the flat release zip into bin/ (Python's zipfile, like the app's
# Models page) and makes the binaries executable.
install_sd_server() {
    local zip="$SDCPP_DIR/dl/$SDCPP_ZIP"
    fetch_pinned "https://github.com/leejet/stable-diffusion.cpp/releases/download/$SDCPP_RELEASE/$SDCPP_ZIP" \
        "$zip" "$SDCPP_ZIP_BYTES" "$SDCPP_ZIP_SHA256" || return 1
    "$PYTHON_BIN" -I -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])' \
        "$zip" "$SDCPP_DIR/bin" || return 1
    local bin
    for bin in sd-server sd-cli; do
        [[ -f "$SDCPP_DIR/bin/$bin" ]] && chmod 755 "$SDCPP_DIR/bin/$bin"
    done
    [[ -f "$SDCPP_DIR/bin/sd-server" ]] || { echo "[WARN] $SDCPP_ZIP has no sd-server."; return 1; }
    rm -f "$zip"
    echo "Installed sd-server ($SDCPP_RELEASE)."
}

install_covers() {
    local failed=0
    assert_command curl "Install it (should ship with macOS already)." || return 1
    assert_command "$PYTHON_BIN" "Install Python 3 and put it on PATH." || return 1
    mkdir -p "$SDCPP_DIR/bin" "$SDCPP_DIR/dl" "$SDCPP_DIR/models" || return 1
    if [[ -f "$SDCPP_DIR/bin/sd-server" ]]; then
        echo "sd-server is already in place, skipping."
    else
        install_sd_server || failed=1
    fi
    fetch_weight z_image_turbo-Q8_0.gguf 6577440704 df1c5baa86d1398c979495a6072dbcee79444fdb884a2445582ba0769c44e9a1 \
        "https://huggingface.co/leejet/Z-Image-Turbo-GGUF/resolve/main/z_image_turbo-Q8_0.gguf" || failed=1
    fetch_weight Qwen3-4B-Instruct-2507-Q4_K_M.gguf 2497281120 3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597 \
        "https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf" || failed=1
    fetch_weight ae.safetensors 335304388 afc8e28272cd15db3919bacdb6918ce9c1ed22e96cb12c4d5ed0fba823529e38 \
        "https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors" || failed=1
    return "$failed"
}

COVERS_OK=1
if [[ "$SKIP_COVERS" == "1" ]]; then
    echo "Skipping the album covers (--skip-covers passed). Install them later on the app's Models page."
elif install_covers; then
    echo "Album covers are ready."
else
    COVERS_OK=0
    echo "[WARN] Album covers are not fully installed - re-run this script (downloads continue) or finish them on the app's Models page."
fi

step "ACE Music V1 Flash (~12 GB)"
# Apple Silicon runs all three of its models on MLX (the backend starts it with --backend mlx --lm-backend mlx, see
# backend/app/config.py). The layout the backend reads under ACE_MUSIC_DIR (external/acemusic by default, so
# backend/.env needs no line for it): bin/ with the prebuilt acemusic service, src/ with the source at the release
# commit, external/patches/ace-music.patch applied, and its uv environment (src/.venv: the mlx extra, no PyTorch),
# models/ with the weights from Hugging Face at a pinned revision: config.json, dit/, decoder/, the language model MLX
# quantized to 4 bits (lm-mlx-4bit/) and the draft model (drafter/), the folders upstream's own download fetches on
# Apple Silicon. The same release, files, sha256 and revision as desktop/manifest.json ("aceMusic", its darwin-arm64
# asset and "mlx") and backend/app/engine_parts.py (ACE_MUSIC_REVISION): bump them together
# (desktop/test/scripts.test.js checks that they match). A failure only warns, the rest of the install goes on.
AM_TAG="v0.4.3"
AM_COMMIT="d97b8501184b23875ed4c2020cc124cb450aef24"
AM_SOURCE_URL="https://github.com/ACE-Music/ACE-Music-V1-Flash/archive/$AM_COMMIT.tar.gz"
AM_SOURCE_BYTES=20903752
AM_SOURCE_SHA256="1ec19a48b397b60cb7c3ae79042dbd30513aec205089592c4a88442e2694fd3d"
AM_BIN_URL="https://github.com/ACE-Music/ACE-Music-V1-Flash/releases/download/$AM_TAG/acemusic-darwin-arm64.tar.gz"
AM_BIN_BYTES=8570311
AM_BIN_SHA256="a46b3ac190ee95e6fbea0603e7ae47f4f08344db8052eceeb89419b521c96622"
# audiocpp/: the audio.cpp release ACE Music runs its tools in (vocal split, words, voice change) and Silero VAD
# (desktop/manifest.json "aceMusic.audiocpp"); apart from the YuE2 engine, which stays at its own version
AM_CPP_TAG="v0.9.9"
AM_CPP_COMMIT="488cdc6f4b2e16ce01f000c5d93e717e70c0ff76"
AM_CPP_URL="https://github.com/0xShug0/audio.cpp/releases/download/$AM_CPP_TAG/audio-$AM_CPP_TAG-bin-macos-arm64-metal.tar.gz"
AM_CPP_BYTES=46786811
AM_CPP_SHA256="bf02f66333e74a22cf30423e9780e4a00f6de9c61ca3236073895c3ef4098e25"
AM_VAD_URL="https://raw.githubusercontent.com/0xShug0/audio.cpp/$AM_CPP_COMMIT/assets/framework/models/silero_vad/silero_vad_16k.safetensors"
AM_VAD_BYTES=1239740
AM_VAD_SHA256="d7fb67a5b4de0414a0178270ee81439b9e3067c883c304aa758c247d50ffd79d"
AM_REPO="ACE-Music/ACE-Music-V1-Flash"
AM_REVISION="24af681c6be59f85cca8213a898de2e0b854ea04"
AM_COMMON_BYTES=6623209241
AM_MLX_BYTES=4243991213
AM_ENV_BYTES=1000000000
AM_PYTHON="3.13"
AM_EXTRA="mlx"
AM_FOLDERS="dit decoder lm-mlx-4bit drafter"
AM_DIR="$EXTERNAL_DIR/acemusic"
AM_OK=1

# A model folder is whole: config.json and a .safetensors file, and no unfinished download of it left by
# "hf download --local-dir" (models/.cache/huggingface/download/<folder>/*.incomplete); the backend checks the same.
am_folder_ok() {
    local dir="$AM_DIR/models/$1"
    [[ -f "$dir/config.json" ]] || return 1
    compgen -G "$dir/*.safetensors" >/dev/null || return 1
    [[ -z "$(find "$AM_DIR/models/.cache/huggingface/download/$1" -name '*.incomplete' -print -quit 2>/dev/null)" ]]
}

# am_retry command...: three tries 10 s apart (uv and hf resume what they had), like the desktop app's steps.
am_retry() {
    local try
    for try in 1 2 3; do
        "$@" && return 0
        [[ "$try" == 3 ]] || { echo "[WARN] Failed (try $try of 3), trying again in 10 s ..."; sleep 10; }
    done
    return 1
}

am_sync() {
    (cd "$AM_DIR/src" && UV_PYTHON_PREFERENCE=only-managed uv sync --frozen --python "$AM_PYTHON" --extra "$AM_EXTRA")
}

install_ace_music() {
    local src="$AM_DIR/src" models="$AM_DIR/models" dl="$AM_DIR/dl" patch="$PATCHES_DIR/ace-music.patch"
    local wanted patched=0 source_changed=0 missing=0 free f complete=1 cpp="$AM_DIR/audiocpp"
    assert_command curl "Install it (should ship with macOS already)." || return 1
    assert_command uv "Install it from https://docs.astral.sh/uv/getting-started/installation/" || return 1
    assert_command git "Install the Command Line Tools (xcode-select --install)." || return 1
    [[ -f "$patch" ]] || { echo "[WARN] $patch is missing from this checkout."; return 1; }
    # the marker holds a hash of the pinned commit and the patch, as the desktop app writes it
    wanted="$( { printf '%s\n' "$AM_COMMIT"; cat "$patch"; } | shasum -a 1 | cut -c1-12)"
    [[ -f "$src/.remiqora-patched" && "$(tr -d '\r\n ' < "$src/.remiqora-patched")" == "$wanted" ]] && patched=1

    # free space for what is still missing, plus a third for unpacking and caches (as the desktop app asks)
    [[ -f "$AM_DIR/bin/acemusic" && "$(cat "$AM_DIR/bin/.remiqora-tag" 2>/dev/null)" == "$AM_TAG" ]] || missing=$(( missing + AM_BIN_BYTES ))
    [[ -x "$cpp/audiocpp_server" && "$(cat "$cpp/.remiqora-tag" 2>/dev/null)" == "$AM_CPP_TAG" ]] || missing=$(( missing + AM_CPP_BYTES + AM_VAD_BYTES ))
    (( patched )) || missing=$(( missing + AM_SOURCE_BYTES ))
    [[ -x "$src/.venv/bin/python" ]] || missing=$(( missing + AM_ENV_BYTES ))
    if [[ "$SKIP_WEIGHTS" != 1 ]]; then
        [[ -f "$models/config.json" ]] && am_folder_ok dit && am_folder_ok decoder || missing=$(( missing + AM_COMMON_BYTES ))
        am_folder_ok lm-mlx-4bit && am_folder_ok drafter || missing=$(( missing + AM_MLX_BYTES ))
    fi
    mkdir -p "$AM_DIR" "$dl" || return 1
    free="$(df -Pk "$AM_DIR" 2>/dev/null | awk 'NR==2 {print $4 * 1024}')"
    if [[ -n "$free" ]] && (( missing > 0 && free < missing * 13 / 10 )); then
        echo "[WARN] Not enough free space: about $(( missing * 13 / 10 / 1000000000 )) GB is needed, $(( free / 1000000000 )) GB is free."
        return 1
    fi

    # -- the service binary
    if [[ -f "$AM_DIR/bin/acemusic" && "$(cat "$AM_DIR/bin/.remiqora-tag" 2>/dev/null)" == "$AM_TAG" ]]; then
        echo "The acemusic service is in place ($AM_TAG)."
    else
        fetch_pinned "$AM_BIN_URL" "$dl/acemusic-darwin-arm64.tar.gz" "$AM_BIN_BYTES" "$AM_BIN_SHA256" || return 1
        rm -rf "$dl/bin-extract" && mkdir -p "$dl/bin-extract" "$AM_DIR/bin" || return 1
        tar -xzf "$dl/acemusic-darwin-arm64.tar.gz" -C "$dl/bin-extract" || return 1
        f="$(find "$dl/bin-extract" -type f -name acemusic -print -quit)"
        [[ -n "$f" ]] || { echo "[WARN] The archive has no acemusic."; return 1; }
        cp "$f" "$AM_DIR/bin/acemusic" && chmod 755 "$AM_DIR/bin/acemusic" || return 1
        printf '%s' "$AM_TAG" > "$AM_DIR/bin/.remiqora-tag"
        rm -rf "$dl/bin-extract" "$dl/acemusic-darwin-arm64.tar.gz"
        echo "Installed the acemusic service ($AM_TAG)."
    fi

    # -- the audio.cpp its tools run in, put together beside its place and moved there whole
    if [[ -x "$cpp/audiocpp_server" && "$(cat "$cpp/.remiqora-tag" 2>/dev/null)" == "$AM_CPP_TAG" ]]; then
        echo "ACE Music's audio.cpp is in place ($AM_CPP_TAG)."
    else
        fetch_pinned "$AM_CPP_URL" "$dl/audiocpp.tar.gz" "$AM_CPP_BYTES" "$AM_CPP_SHA256" || return 1
        fetch_pinned "$AM_VAD_URL" "$dl/silero_vad_16k.safetensors" "$AM_VAD_BYTES" "$AM_VAD_SHA256" || return 1
        rm -rf "$cpp.tmp" && mkdir -p "$cpp.tmp/silero_vad" || return 1
        tar -xzf "$dl/audiocpp.tar.gz" -C "$cpp.tmp" || return 1
        [[ -f "$cpp.tmp/audiocpp_server" ]] || { echo "[WARN] The archive has no audiocpp_server."; return 1; }
        chmod 755 "$cpp.tmp/audiocpp_server" && cp "$dl/silero_vad_16k.safetensors" "$cpp.tmp/silero_vad/" || return 1
        rm -rf "$cpp.tmp/tools"
        # tells the backend the device (backend/app/features.py)
        printf '{"revision": "%s", "backend": "metal"}' "$AM_CPP_COMMIT" > "$cpp.tmp/build.json"
        printf '%s' "$AM_CPP_TAG" > "$cpp.tmp/.remiqora-tag"
        rm -rf "$cpp" && mv "$cpp.tmp" "$cpp" || return 1
        rm -f "$dl/audiocpp.tar.gz" "$dl/silero_vad_16k.safetensors"
        echo "Installed ACE Music's audio.cpp ($AM_CPP_TAG)."
    fi

    # -- the source at the pinned commit, patched. A changed patch (or commit) unpacks it again; the environment stays.
    if (( patched )); then
        echo "The source is in place, the patch applied."
    else
        [[ -f "$src/.remiqora-patched" ]] && echo "A newer patch: applying it again (the environment and the models stay)."
        fetch_pinned "$AM_SOURCE_URL" "$dl/ACE-Music-V1-Flash-$AM_COMMIT.tar.gz" "$AM_SOURCE_BYTES" "$AM_SOURCE_SHA256" || return 1
        local tmp="$src.tmp" name
        # a re-patch that was cut short may have left the environment and its record in the temporary folder
        if [[ -d "$tmp" ]]; then
            mkdir -p "$src"
            for name in .venv .remiqora-extras; do
                if [[ -e "$tmp/$name" && ! -e "$src/$name" ]]; then mv "$tmp/$name" "$src/$name" || return 1; fi
            done
            rm -rf "$tmp"
        fi
        mkdir -p "$tmp"
        tar -xzf "$dl/ACE-Music-V1-Flash-$AM_COMMIT.tar.gz" -C "$tmp" --strip-components=1 || return 1
        # external/ sits inside Remiqora's own git checkout: without the ceiling, git apply would take the patch's
        # paths as that repository's and skip them all with exit code 0. The reverse check proves the patch is in.
        GIT_CEILING_DIRECTORIES="$AM_DIR" git -C "$tmp" apply --whitespace=nowarn "$patch" >&2 || { echo "[WARN] The patch did not apply: $patch"; return 1; }
        GIT_CEILING_DIRECTORIES="$AM_DIR" git -C "$tmp" apply --check --reverse "$patch" >&2 || { echo "[WARN] The patch did not apply: $patch"; return 1; }
        rm -f "$src/.remiqora-patched"
        # the environment and the records go with the new source (every entry the new source does not have)
        if [[ -d "$src" ]]; then
            for name in "$src"/* "$src"/.[!.]*; do
                if [[ -e "$name" && ! -e "$tmp/$(basename "$name")" ]]; then mv "$name" "$tmp/" || return 1; fi
            done
        fi
        printf '%s' "$wanted" > "$tmp/.remiqora-patched"
        rm -rf "$src" && mv "$tmp" "$src" || return 1
        rm -f "$dl/ACE-Music-V1-Flash-$AM_COMMIT.tar.gz"
        source_changed=1
        echo "The $AM_TAG source is ready."
    fi

    # -- the environment: uv sync --frozen against upstream's uv.lock with the mlx extra (mlx, mlx-lm, mlx-dspark;
    # no PyTorch, no vLLM), on a uv-managed Python 3.13 (never a system Python that may later be removed or upgraded)
    if [[ -x "$src/.venv/bin/python" && "$source_changed" == 0 && "$(tr -d '\r\n ' < "$src/.remiqora-extras" 2>/dev/null)" == "$AM_EXTRA" ]]; then
        echo "The environment is in place."
    else
        rm -f "$src/.remiqora-extras"
        echo "Running 'uv sync --extra $AM_EXTRA' for ACE Music (~$(( AM_ENV_BYTES / 1000000000 )) GB) ..."
        am_retry am_sync || return 1
        printf '%s' "$AM_EXTRA" > "$src/.remiqora-extras"
        echo "The environment is ready."
    fi

    # -- the weights, by the environment's own Hugging Face CLI (hf_xet comes with it) at the pinned revision; a
    # download cut short is picked up where it stopped on the next run
    local folders=($AM_FOLDERS) include=(--include config.json)
    [[ -f "$models/config.json" ]] || complete=0
    for f in "${folders[@]}"; do am_folder_ok "$f" || complete=0; done
    if (( complete )); then
        echo "The models are in place: ${folders[*]}"
    elif [[ "$SKIP_WEIGHTS" == 1 ]]; then
        echo "Models skipped (--skip-weights): download them on the app's Models page or re-run without it."
        return 1
    else
        mkdir -p "$models" || return 1
        for f in "${folders[@]}"; do include+=(--include "$f/*"); done
        echo "Downloading the models (${folders[*]}) from Hugging Face ..."
        if [[ "${REMIQORA_DOWNLOAD_SOURCE:-auto}" == mirror ]] || ! am_retry env HF_HUB_DISABLE_TELEMETRY=1 "$src/.venv/bin/hf" download "$AM_REPO" --revision "$AM_REVISION" \
            --local-dir "$models" "${include[@]}"; then
            # Hugging Face cannot be reached: file by file, each checked, so from a mirror too
            [[ "${REMIQORA_DOWNLOAD_SOURCE:-auto}" != official ]] || return 1
            "$PYTHON_BIN" -I "$FETCHER" ace-music --out "$models" config.json "${folders[@]}" || return 1
        fi
        for f in "${folders[@]}"; do
            am_folder_ok "$f" || { echo "[WARN] The models did not download completely: $f"; return 1; }
        done
        echo "The models are downloaded."
    fi
    return 0
}

# Started by this script (or the desktop app's layout): its record of the service or of the patched source is there.
# A folder with neither was set up by hand (a git checkout, a link to another install): it is left exactly as it is.
am_started=0
if [[ -f "$AM_DIR/bin/.remiqora-tag" || -f "$AM_DIR/src/.remiqora-patched" ]]; then am_started=1; fi
if [[ "$(uname -m)" != "arm64" ]]; then
    echo "Not available on this Mac: ACE Music runs on MLX, on Apple Silicon only."
elif [[ "$am_started" == 0 && -d "$AM_DIR" && -n "$(ls -A "$AM_DIR" 2>/dev/null)" ]]; then
    echo "Set up by hand, left as it is: $AM_DIR"
else
    AM_WANT="${ACE_MUSIC:-$ACE_MUSIC_FLAG}"
    if [[ "$am_started" == 1 && "$AM_WANT" != 0 ]]; then AM_WANT=1; fi
    if [[ -z "$AM_WANT" ]]; then
        AM_WANT=0
        echo "Songs with vocals from a description and lyrics, covers from the notes. A separate engine, still a test one."
        echo "About $(( (AM_BIN_BYTES + AM_SOURCE_BYTES + AM_ENV_BYTES + AM_COMMON_BYTES + AM_MLX_BYTES) / 1000000000 )) GB on disk. Memory, as its authors measured it on an M5 Max: 7.9 GB for the"
        echo "language model with its draft model, 17 GB for the DiT and audio decoder (with MLX's cache); on chips other than"
        echo "Max and Ultra the song is written first and rendered afterwards, so the two are not in memory at once."
        if [[ -t 0 ]]; then
            AM_ANSWER=""
            read -r -p "Install ACE Music now? (y/N) " AM_ANSWER || AM_ANSWER=""
            case "$AM_ANSWER" in [yY]*) AM_WANT=1 ;; esac
        fi
    fi
    if [[ "$AM_WANT" == 1 ]]; then
        echo "The models are under the ACE Music v1 Flash Community License: https://huggingface.co/$AM_REPO/blob/$AM_REVISION/LICENSE"
        # a failure here does not stop the rest of the install: the next run picks up where this one stopped
        if install_ace_music; then
            echo "ACE Music is ready."
        else
            AM_OK=0
            echo "[WARN] ACE Music is not fully installed - re-run this script (downloads continue)."
        fi
    else
        echo "Skipped. Later: ./setup_models.sh --ace-music"
    fi
fi

step "backend/.env"
ENV_FILE="$ROOT/backend/.env"
FFMPEG_BIN_DIR=$(find_ffmpeg_bin_dir || true)
if [[ -n "${FFMPEG_BIN_DIR:-}" ]]; then
    echo "Found ffmpeg at $FFMPEG_BIN_DIR"
else
    echo "Could not find ffmpeg (install it via ./setup_prereqs.sh) - FFMPEG_BIN_DIR will need setting by hand."
fi

if [[ ! -f "$ENV_FILE" ]]; then
    cat > "$ENV_FILE" <<EOF
# Paths to the two AI model repos this app orchestrates.
ACE_STEP_DIR=$ACE_DIR
YUE2_DIR=$AUDIOCPP_DIR

# Separate uv-managed venv/project for Demucs (stem separation).
DEMUCS_DIR=$DEMUCS_DIR

# Stable Audio 3: our HTTP server (external/sa3-server). Weights come from the Hugging Face
# cache; download them from the app's Stable Audio 3 page (or --stable-audio-models when running this script).
STABLE_AUDIO_DIR=$STABLE_AUDIO_DIR
STABLE_AUDIO_PRELOAD=small-music

# ffmpeg bin dir (used by ACE-Step's process launch and by our own
# non-WAV-upload transcoding for YuE2).
FFMPEG_BIN_DIR=${FFMPEG_BIN_DIR:-}

# No CUDA_BIN_DIR here on purpose: on macOS, YuE2 (audiocpp_server) is
# built with the Metal backend and ACE-Step/Demucs run on PyTorch's MPS
# backend, both built into macOS - there's no CUDA toolkit to point at.
EOF
    echo "Wrote backend/.env pointing at the cloned repos."
    if [[ -z "${FFMPEG_BIN_DIR:-}" ]]; then
        echo "Still edit FFMPEG_BIN_DIR in backend/.env for your machine."
    fi
else
    echo "backend/.env already exists - not overwriting. Cloned repo paths:"
    echo "  ACE_STEP_DIR=$ACE_DIR"
    echo "  YUE2_DIR=$AUDIOCPP_DIR"
    echo "  DEMUCS_DIR=$DEMUCS_DIR"
    echo "  STABLE_AUDIO_DIR=$STABLE_AUDIO_DIR"
    if [[ -n "${FFMPEG_BIN_DIR:-}" ]]; then
        echo "  FFMPEG_BIN_DIR=$FFMPEG_BIN_DIR (detected - edit backend/.env if it doesn't already match)"
    fi
fi

step "Done"
echo "Remaining manual steps (see README.md):"
if [[ -z "${FFMPEG_BIN_DIR:-}" ]]; then
    echo "  - Install ffmpeg (./setup_prereqs.sh) and point FFMPEG_BIN_DIR at its bin folder."
fi
echo "  - ACE-Step's own checkpoints download automatically on its first request."
echo "  - The editor's AI arranger adds parts with the ACE-Step base model (~4.8 GB). Fetch it once:"
echo "      cd \"$ACE_DIR\" && uv run acestep-download --model acestep-v15-base"
if [[ "$COVERS_OK" == "0" ]]; then
    echo "  - Album covers did not finish: re-run this script or install them on the app's Models page."
fi
if [[ "$AM_OK" == "0" ]]; then
    echo "  - ACE Music did not finish: re-run ./setup_models.sh --ace-music (downloads continue)."
fi
echo "  - Then run ./dev.sh or ./prod_run.sh."
