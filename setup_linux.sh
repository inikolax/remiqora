#!/usr/bin/env bash
# Remiqora from source on Linux with an NVIDIA GPU: clones ACE-Step 1.5 and audio.cpp (YuE2), applies our patch,
# builds YuE2 with CUDA, downloads its weights, sets up Demucs, Stable Audio 3, the prompt assistant and the album-cover
# engine, and writes backend/.env. Run it again any time: what is done is skipped, a newer ACE-Step patch is applied again.
#   SKIP_WEIGHTS=1               leave out YuE2's weights (to download them later)
#   STABLE_AUDIO_MODELS="medium small-sfx"   Stable Audio 3 checkpoints to download now (or later in the app)
#   PROMPT_ASSISTANT_MODEL=Qwen/Qwen3.5-2B   the assistant's model to download now (or later on the Models page)
#   ACE_BASE=1                   download the ACE-Step base model for the AI arranger without asking
#   SKIP_COVERS=1                leave out the album-cover engine (sd.cpp + Z-Image Turbo, ~9.5 GB; or later in the app)
#   ACE_MUSIC=1                  install ACE Music V1 Flash (~13 GB, x86-64) without asking; ACE_MUSIC=0 never asks
#   ACE_MUSIC_LMS="int4 bf16"    ACE Music's language models: int4 (vLLM, the default), bf16 (Transformers), fp8 (vLLM)
#   REMIQORA_LANG=ru|en          the language of the messages
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXTERNAL_DIR="$ROOT/external"
# Resumed and checked downloads, from a mirror when the official site cannot be reached. REMIQORA_DOWNLOAD_SOURCE: auto
# (default), official (never a mirror) or mirror (mirrors first); the mirrors: backend/app/download_mirrors.json.
FETCHER="$ROOT/backend/app/fetcher.py"
PATCHES_DIR="$EXTERNAL_DIR/patches"
LOGS_DIR="$ROOT/backend/logs/setup"
PYTHON_BIN="${PYTHON_BIN:-python3}"
UV_BIN="${UV_BIN:-uv}"
NODE_BIN="${NODE_BIN:-node}"
NPM_BIN="${NPM_BIN:-npm}"
CMAKE_BIN="${CMAKE_BIN:-cmake}"
NVCC_BIN="${NVCC_BIN:-nvcc}"
STABLE_AUDIO_MODELS="${STABLE_AUDIO_MODELS:-}"
AUDIOCPP_REF="${AUDIOCPP_REF:-04a37f2}"
ACE_STEP_REF="${ACE_STEP_REF:-ca1e85f}"
YUE2_PORT="${YUE2_SERVER_PORT:-8080}"

# shellcheck source=scripts/console.sh
source "$ROOT/scripts/console.sh"
select_language
banner "$(t 'Установка движков и моделей' 'Installing the engines and models')"

if [[ "$(uname -s)" != "Linux" ]]; then
  fail "$(t 'setup_linux.sh — для Linux. На macOS: setup_models.sh, на Windows: install.bat.' 'setup_linux.sh is for Linux. On macOS: setup_models.sh, on Windows: install.bat.')"
  exit 1
fi

# A failure ends in one clear red line and where to read more
on_error() {
  local code=$?
  printf '\n'
  fail "$(t "Установка остановилась (код $code)." "The install stopped (code $code).")"
  note "$(t "Подробности — в журналах: $LOGS_DIR. Запустите скрипт ещё раз: готовое не делается заново." "Details are in the logs: $LOGS_DIR. Run the script again: what is done stays done.")"
  wait_close
  exit "$code"
}
trap on_error ERR

# run_step "what" log-name command... : one engine step with a live line, its full output in the log
run_step() {
  local what="$1" log="$LOGS_DIR/$2.log"; shift 2
  if ! run_quiet "$what" "$log" "$@"; then
    tail -n 30 "$log" | sed 's/^/    /' >&2
    fail "$(t "Не получилось: $what" "Failed: $what")"
    note "$(t "Весь вывод: $log" "Full output: $log")"
    return 1
  fi
}

# ---------------------------------------------------------------- tools
step "$(t 'Проверка инструментов' 'Checking the tools')"
missing=()
for cmd in git "$PYTHON_BIN" "$UV_BIN" "$NODE_BIN" "$NPM_BIN" "$CMAKE_BIN" ffmpeg "$NVCC_BIN"; do
  if command -v "$cmd" >/dev/null 2>&1; then
    ok "$(printf '%-8s' "$cmd") $(dim "$(command -v "$cmd")")"
  else
    missing+=("$cmd")
  fi
done
if (( ${#missing[@]} )); then
  fail "$(t "Не найдено: ${missing[*]}" "Not found: ${missing[*]}")"
  note "$(t 'Поставьте их (nvcc — из CUDA Toolkit) и запустите скрипт ещё раз. Ничего не установлено.' 'Install them (nvcc comes with the CUDA Toolkit) and run the script again. Nothing was installed.')"
  wait_close
  exit 2
fi
mkdir -p "$EXTERNAL_DIR" "$LOGS_DIR"

# Clones (once) and checks out a pinned commit, applies our patch, prints the folder on stdout (everything else goes
# to stderr: the caller captures stdout as the path). The marker holds the hash of the applied patch, so a newer patch
# is applied again on the next run: the files the old one added are removed, tracked files go back to the pinned
# commit, untracked folders (checkpoints, .venv, LoRAs) stay.
init_repo() {
  local name="$1" url="$2" ref="$3" patch="${4:-}"
  local dir="$EXTERNAL_DIR/$name"
  local marker="$dir/.remiqora-setup-done"
  local wanted="nopatch" applied=""
  [[ -n "$patch" ]] && wanted="$(sha1sum "$patch" | cut -c1-12)"
  if [[ ! -d "$dir/.git" ]]; then
    note "$(t 'Клонирую' 'Cloning') $url" >&2
    git clone -q "$url" "$dir" >&2
  fi
  [[ -f "$marker" ]] && applied="$(tr -d '\r\n ' < "$marker")"
  if [[ "$applied" == "$wanted" ]]; then
    if [[ -n "$patch" ]]; then ok "$(t 'Исходники на месте, патч применён' 'The source is in place, the patch applied')" >&2
    else ok "$(t 'Исходники на месте' 'The source is in place')" >&2; fi
    printf '%s\n' "$dir"
    return
  fi
  if [[ -n "$applied" && -n "$patch" ]]; then
    note "$(t 'Вышла новая версия патча: накладываю заново (окружение и модели остаются).' 'A newer patch: applying it again (the environment and the models stay).')" >&2
  fi
  if [[ -n "$patch" ]]; then
    awk '/^diff --git /{f=substr($4,3); n=NR; next} NR==n+1 && /^new file mode/{print f}' "$patch" |
      while IFS= read -r rel; do rm -f "$dir/$rel"; done
  fi
  if ! git -C "$dir" -c advice.detachedHead=false checkout -q --force --detach "$ref" >&2 2>/dev/null; then
    git -C "$dir" fetch -q origin >&2
    git -C "$dir" -c advice.detachedHead=false checkout -q --force --detach "$ref" >&2
  fi
  if [[ -n "$patch" ]]; then
    if ! git -C "$dir" apply --whitespace=nowarn "$patch" >&2; then
      fail "$(t "Патч не наложился: $patch" "The patch did not apply: $patch")"
      exit 3
    fi
  fi
  printf '%s' "$wanted" > "$marker"
  ok "$(t "Версия $ref готова" "Version $ref is ready")" >&2
  printf '%s\n' "$dir"
}

sync_project() {   # sync_project dir "name" log-name
  run_step "$(t "Окружение Python для $2 (с PyTorch для CUDA, может занять время)" "The Python environment for $2 (with PyTorch for CUDA, this can take a while)")" "$3" \
    bash -c 'cd "$1" && "$2" sync' _ "$1" "$UV_BIN"
  ok "$(t "Окружение $2 готово" "The environment for $2 is ready")"
}

# ---------------------------------------------------------------- ACE-Step
step 'ACE-Step 1.5'
ACE_DIR="$(init_repo ACE-Step-1.5 https://github.com/ace-step/ACE-Step-1.5.git "$ACE_STEP_REF" "$PATCHES_DIR/ace-step.patch")"
sync_project "$ACE_DIR" ACE-Step ace-step

# ---------------------------------------------------------------- YuE2
step 'YuE2 (audio.cpp)'
AUDIOCPP_DIR="$(init_repo audio.cpp https://github.com/0xShug0/audio.cpp.git "$AUDIOCPP_REF")"
CUDA_TOOLKIT_PREFIX="${CUDA_TOOLKIT_PREFIX:-$(cd "$(dirname "$(command -v "$NVCC_BIN")")/.." && pwd)}"
for header in cublas_v2.h cufft.h; do
  if [[ ! -f "$CUDA_TOOLKIT_PREFIX/include/$header" ]]; then
    fail "$(t "Нет $CUDA_TOOLKIT_PREFIX/include/$header" "Missing $CUDA_TOOLKIT_PREFIX/include/$header")"
    note "$(t 'Поставьте пакеты разработки cuBLAS и cuFFT для этой версии CUDA Toolkit.' 'Install the cuBLAS and cuFFT development packages for this CUDA Toolkit.')"
    exit 4
  fi
done
if [[ -x "$AUDIOCPP_DIR/build/linux-cuda-release/bin/audiocpp_server" && "${REBUILD_YUE2:-0}" != 1 ]]; then
  ok "$(t 'audiocpp_server уже собран' 'audiocpp_server is already built') $(dim '(REBUILD_YUE2=1 — заново / to rebuild)')"
  # the string only the model's own code has: the same check as in backend/app/speech.py
  if ! grep -aqF supertonic.weight_type "$AUDIOCPP_DIR/build/linux-cuda-release/bin/audiocpp_server"; then
    note "$(t 'В этой сборке нет речи (Supertonic 3), остальное работает. Чтобы добавить: закройте Remiqora и запустите REBUILD_YUE2=1 ./setup_linux.sh' 'This build has no speech (Supertonic 3), the rest works. To add it: close Remiqora and run REBUILD_YUE2=1 ./setup_linux.sh')"
  fi
else
  build_yue2() {
    cd "$AUDIOCPP_DIR"
    chmod +x scripts/build_linux.sh
    export CUDACXX
    CUDACXX="$(command -v "$NVCC_BIN")"
    export CMAKE_PREFIX_PATH="$CUDA_TOOLKIT_PREFIX${CMAKE_PREFIX_PATH:+:$CMAKE_PREFIX_PATH}"
    export CMAKE_LIBRARY_PATH="$CUDA_TOOLKIT_PREFIX/lib${CMAKE_LIBRARY_PATH:+:$CMAKE_LIBRARY_PATH}"
    # Keep /usr/include in its default search position so libstdc++'s
    # <cmath> can find the system math.h via #include_next.
    if [[ ! "$CUDA_TOOLKIT_PREFIX/include" -ef /usr/include ]]; then
      export CPLUS_INCLUDE_PATH="$CUDA_TOOLKIT_PREFIX/include${CPLUS_INCLUDE_PATH:+:$CPLUS_INCLUDE_PATH}"
      export C_INCLUDE_PATH="$CUDA_TOOLKIT_PREFIX/include${C_INCLUDE_PATH:+:$C_INCLUDE_PATH}"
    fi
    ./scripts/build_linux.sh --backend cuda --build-dir build/linux-cuda-release --model-set custom \
      --models "yue2,sheetsage2,muscriptor,supertonic" --native-model-manager --target audiocpp_server
  }
  run_step "$(t 'Сборка audiocpp_server с CUDA (yue2 + sheetsage2 + muscriptor + supertonic), 5–15 минут' 'Building audiocpp_server with CUDA (yue2 + sheetsage2 + muscriptor + supertonic), 5-15 minutes')" yue2-build \
    bash -c "$(declare -f build_yue2); AUDIOCPP_DIR='$AUDIOCPP_DIR' NVCC_BIN='$NVCC_BIN' CUDA_TOOLKIT_PREFIX='$CUDA_TOOLKIT_PREFIX' build_yue2"
  ok "$(t 'audiocpp_server собран' 'audiocpp_server is built')"
fi

step "$(t 'Модели YuE2, SheetSage2, MuScriptor (~10 ГБ)' 'YuE2, SheetSage2, MuScriptor models (~10 GB)')"
if [[ "${SKIP_WEIGHTS:-0}" == "1" ]]; then
  note "$(t 'Пропущено (SKIP_WEIGHTS=1).' 'Skipped (SKIP_WEIGHTS=1).')"
else
  for pkg in yue2_main_q8_0 yue2_main_q4_0 yue2_vae_f16 sheetsage2_orig muscriptor_small_f32; do
    run_step "$pkg" "weights-$pkg" bash -c 'cd "$1" && "$2" -I "$4" yue2 "$3"' _ "$AUDIOCPP_DIR" "$PYTHON_BIN" "$pkg" "$FETCHER"
    ok "$pkg"
  done
fi

# ---------------------------------------------------------------- Demucs
step "$(t 'Demucs — разделение на стемы' 'Demucs — stem separation')"
# torch from PyTorch's cu128 index (plain PyPI has a CPU-only wheel), requires-python in ACE-Step's range (newer
# Pythons fall back to the CPU wheel), numpy because demucs imports it without declaring it
DEMUCS_DIR="$EXTERNAL_DIR/Demucs"
mkdir -p "$DEMUCS_DIR"
cat > "$DEMUCS_DIR/pyproject.toml" <<"PYPROJECT"
[project]
name = "demucs-runner"
version = "0.1.0"
requires-python = ">=3.11,<3.13"
dependencies = [
  "demucs>=4.0.1",
  "numpy>=1.26.4",
  "torch>=2.10.0",
]

[tool.uv]
package = false

[[tool.uv.index]]
name = "pytorch-cu128"
url = "https://download.pytorch.org/whl/cu128"
explicit = true

[tool.uv.sources]
torch = { index = "pytorch-cu128" }
PYPROJECT
sync_project "$DEMUCS_DIR" Demucs demucs

# ---------------------------------------------------------------- Stable Audio 3
step 'Stable Audio 3'
# Our server around Stability's stable-audio-3 package (external/sa3-server). medium, small-music and small-sfx are
# gated: accept the licence on huggingface.co and save a token (in the app, or "external/sa3-server/.venv/bin/hf auth
# login"). The -base checkpoints are open.
STABLE_AUDIO_DIR="$EXTERNAL_DIR/sa3-server"
if [[ -f "$STABLE_AUDIO_DIR/pyproject.toml" ]]; then
  sync_project "$STABLE_AUDIO_DIR" 'Stable Audio 3' stable-audio
  for model in ${STABLE_AUDIO_MODELS//,/ }; do
    if run_step "$(t 'Скачиваю' 'Downloading') $model" "stable-audio-$model" "$STABLE_AUDIO_DIR/.venv/bin/python" -m sa3_server.download "$model"; then
      ok "$model"
    else
      warn "$(t "Не скачалось: $model. Его можно скачать позже на странице Stable Audio 3." "Not downloaded: $model. Download it later on the Stable Audio 3 page.")"
    fi
  done
  [[ -z "$STABLE_AUDIO_MODELS" ]] && note "$(t 'Веса скачиваются в приложении, на странице Stable Audio 3.' 'The weights are downloaded in the app, on the Stable Audio 3 page.')"
else
  warn "$(t 'В этой копии нет external/sa3-server: Stable Audio 3 пропущен.' 'external/sa3-server is missing from this checkout: Stable Audio 3 skipped.')"
fi

# ---------------------------------------------------------------- the prompt assistant
step "$(t 'Помощник промтов' 'The prompt assistant')"
ASSISTANT_DIR="$EXTERNAL_DIR/prompt-assistant"
if [[ -f "$ASSISTANT_DIR/pyproject.toml" ]]; then
  sync_project "$ASSISTANT_DIR" "$(t 'помощника' 'the assistant')" prompt-assistant
  if [[ -n "${PROMPT_ASSISTANT_MODEL:-}" ]]; then
    run_step "$(t 'Скачиваю' 'Downloading') $PROMPT_ASSISTANT_MODEL" prompt-assistant-model "$ASSISTANT_DIR/.venv/bin/python" -m prompt_assistant.download "$PROMPT_ASSISTANT_MODEL"
    ok "$PROMPT_ASSISTANT_MODEL"
  else
    note "$(t 'Его модель скачивается в приложении, на странице «Модели».' 'Its model is downloaded in the app, on the Models page.')"
  fi
else
  warn "$(t 'В этой копии нет external/prompt-assistant: помощник пропущен.' 'external/prompt-assistant is missing from this checkout: the assistant skipped.')"
fi

# ---------------------------------------------------------------- the ACE-Step base model
step "$(t 'Base-модель ACE-Step для ИИ-аранжировщика (~4,8 ГБ)' 'The ACE-Step base model for the AI arranger (~4.8 GB)')"
base_dir="$ACE_DIR/checkpoints/acestep-v15-base"
if [[ -f "$base_dir/model.safetensors" ]] && ! ls "$base_dir"/.cache/huggingface/download/*.incomplete >/dev/null 2>&1; then
  ok "$(t 'Уже скачана' 'Already downloaded')"
elif [[ "${SKIP_WEIGHTS:-0}" == "1" ]]; then
  note "$(t 'Пропущено.' 'Skipped.')"
else
  want="${ACE_BASE:-}"
  if [[ -z "$want" ]]; then
    answer="$(ask "$(t 'Скачать сейчас? Без неё не работает «Добавить партию» (y/N)' 'Download it now? "Add a part" needs it (y/N)')" N)"
    [[ "$answer" =~ ^[yYдД] ]] && want=1 || want=0
  fi
  if [[ "$want" == 1 ]]; then
    # --with hf_xet: the models are on Xet storage, plain HTTP was ~80 times slower; --force resumes a half download
    run_step "$(t 'Скачиваю base-модель' 'Downloading the base model')" ace-base \
      bash -c 'cd "$1" && "$2" run --with hf_xet acestep-download --force --model acestep-v15-base' _ "$ACE_DIR" "$UV_BIN"
    ok "$(t 'Скачана' 'Downloaded')"
  else
    note "$(t 'Позже: ACE_BASE=1 ./setup_linux.sh, или скачайте её из приложения.' 'Later: ACE_BASE=1 ./setup_linux.sh, or download it from the app.')"
  fi
fi

# ---------------------------------------------------------------- album covers
# stable-diffusion.cpp's prebuilt sd-server (Vulkan: no Linux CUDA build is published, Vulkan runs on NVIDIA too) and
# the Z-Image Turbo weights, in the layout the backend reads (SDCPP_DIR/bin, SDCPP_DIR/models; SDCPP_DIR defaults to
# external/sdcpp). The same release and files as backend/app/engine_parts.py (SDCPP_RELEASE, _SDCPP_ZIPS, COVER_FILES)
# and desktop/manifest.json ("cover"): bump them together. A failure here only warns, the rest of the install goes on:
# the Models page fetches what is missing.
step "$(t 'Обложки альбомов: stable-diffusion.cpp + Z-Image Turbo (~9,5 ГБ)' 'Album covers: stable-diffusion.cpp + Z-Image Turbo (~9.5 GB)')"
SDCPP_RELEASE="master-1106-532d2c1"
SDCPP_ZIP="sd-master-532d2c1-bin-Linux-Ubuntu-26.04-x86_64-vulkan.zip"
SDCPP_DIR="$EXTERNAL_DIR/sdcpp"

file_bytes() { if [[ -f "$1" ]]; then wc -c < "$1" | tr -d ' '; else echo 0; fi; }

# fetch_pinned url path bytes sha256: backend/app/fetcher.py (resumed, checked, mirrors), then the sha256; a file that
# does not match is removed. Files already there with the right size are not downloaded again.
fetch_pinned() {
  local url="$1" path="$2" bytes="$3" sha256="$4" name actual
  name="$(basename "$path")"
  if [[ "$(file_bytes "$path")" != "$bytes" ]]; then
    # what an earlier run of this script left half way
    if [[ -f "$path" && ! -f "$path.part" ]] && (( $(file_bytes "$path") < bytes )); then mv "$path" "$path.part"; fi
    run_step "$(t 'Скачиваю' 'Downloading') $name ($(( bytes / 1000000 )) MB)" "covers-$name" \
      "$PYTHON_BIN" -I "$FETCHER" file --url "$url" --out "$path" --bytes "$bytes" --sha256 "$sha256" || return 1
  fi
  actual="$(sha256sum "$path" | cut -d' ' -f1)"
  if [[ "$actual" != "$sha256" ]]; then
    rm -f "$path"
    warn "$(t "Не совпала контрольная сумма sha256, файл удалён: $name" "The sha256 does not match, the file was removed: $name")"
    return 1
  fi
}

# fetch_weight name bytes sha256 url: a file already there with the right size is kept as it is
fetch_weight() {
  if [[ "$(file_bytes "$SDCPP_DIR/models/$1")" == "$2" ]]; then
    ok "$(t 'Уже на месте:' 'Already in place:') $1"
    return 0
  fi
  fetch_pinned "$4" "$SDCPP_DIR/models/$1" "$2" "$3" && ok "$1"
}

install_sd_server() {
  local zip="$SDCPP_DIR/dl/$SDCPP_ZIP" bin
  fetch_pinned "https://github.com/leejet/stable-diffusion.cpp/releases/download/$SDCPP_RELEASE/$SDCPP_ZIP" "$zip" \
    42212329 ca30fe17f1735cdfb4c8561b75799070c25cc86a9e5438f4c0e1b163baae4e12 || return 1
  # the zip is flat: unpacked into bin/ with Python's zipfile (like the Models page), which drops the exec bits
  "$PYTHON_BIN" -I -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])' "$zip" "$SDCPP_DIR/bin" || return 1
  for bin in sd-server sd-cli; do
    if [[ -f "$SDCPP_DIR/bin/$bin" ]]; then chmod 755 "$SDCPP_DIR/bin/$bin"; fi
  done
  [[ -f "$SDCPP_DIR/bin/sd-server" ]] || return 1
  rm -f "$zip"
  ok "$(t "sd-server установлен ($SDCPP_RELEASE)" "sd-server is installed ($SDCPP_RELEASE)")"
}

install_covers() {
  local failed=0
  if ! command -v curl >/dev/null 2>&1; then
    warn "$(t 'Не найден curl: обложки пропущены.' 'curl was not found: covers skipped.')"
    return 1
  fi
  mkdir -p "$SDCPP_DIR/bin" "$SDCPP_DIR/dl" "$SDCPP_DIR/models" || return 1
  if [[ -f "$SDCPP_DIR/bin/sd-server" ]]; then
    ok "$(t 'sd-server уже на месте' 'sd-server is already in place')"
  else
    install_sd_server || failed=1
  fi
  fetch_weight z_image_turbo-Q8_0.gguf 6577440704 df1c5baa86d1398c979495a6072dbcee79444fdb884a2445582ba0769c44e9a1 \
    https://huggingface.co/leejet/Z-Image-Turbo-GGUF/resolve/main/z_image_turbo-Q8_0.gguf || failed=1
  fetch_weight Qwen3-4B-Instruct-2507-Q4_K_M.gguf 2497281120 3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597 \
    https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf || failed=1
  fetch_weight ae.safetensors 335304388 afc8e28272cd15db3919bacdb6918ce9c1ed22e96cb12c4d5ed0fba823529e38 \
    https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors || failed=1
  return "$failed"
}

if [[ "${SKIP_COVERS:-0}" == "1" ]]; then
  note "$(t 'Пропущено (SKIP_COVERS=1). Их можно поставить позже на странице «Модели».' 'Skipped (SKIP_COVERS=1). Install them later on the Models page.')"
else
  if ! command -v vulkaninfo >/dev/null 2>&1 && ! { ldconfig -p 2>/dev/null | grep -q 'libvulkan\.so\.1'; }; then
    warn "$(t 'Не найден загрузчик Vulkan: обложкам он нужен (libvulkan1 и mesa-vulkan-drivers или Vulkan-драйвер NVIDIA).' 'The Vulkan loader was not found: covers need it (libvulkan1 and mesa-vulkan-drivers, or NVIDIA'"'"'s Vulkan driver).')"
  fi
  if install_covers; then
    ok "$(t 'Обложки готовы' 'Covers are ready')"
  else
    warn "$(t 'Обложки поставлены не полностью: запустите скрипт ещё раз (загрузки продолжатся) или докачайте на странице «Модели».' 'Covers are not fully installed: run the script again (downloads continue) or finish them on the Models page.')"
  fi
fi

# ---------------------------------------------------------------- ACE Music V1 Flash
# The layout the backend reads under ACE_MUSIC_DIR (external/acemusic by default, backend/app/config.py): bin/ with the
# prebuilt acemusic service, src/ with the source at the release commit, external/patches/ace-music.patch applied, and
# its uv environment (src/.venv: PyTorch and vLLM from PyPI), models/ with the weights from Hugging Face at a pinned
# revision. The same release, files, sha256 and revision as desktop/manifest.json ("aceMusic") and
# backend/app/engine_parts.py (ACE_MUSIC_REVISION): bump them together (desktop/test/scripts.test.js checks that they
# match). Not tested on Linux by the maintainer yet; a failure only warns, the rest of the install goes on.
step "$(t 'ACE Music V1 Flash (~13 ГБ)' 'ACE Music V1 Flash (~13 GB)')"
AM_TAG="v0.4.3"
AM_COMMIT="d97b8501184b23875ed4c2020cc124cb450aef24"
AM_SOURCE_URL="https://github.com/ACE-Music/ACE-Music-V1-Flash/archive/$AM_COMMIT.tar.gz"
AM_SOURCE_BYTES=20903752
AM_SOURCE_SHA256="1ec19a48b397b60cb7c3ae79042dbd30513aec205089592c4a88442e2694fd3d"
AM_BIN_URL="https://github.com/ACE-Music/ACE-Music-V1-Flash/releases/download/$AM_TAG/acemusic-linux-x86_64.tar.gz"
AM_BIN_BYTES=8976866
AM_BIN_SHA256="a6e1418626cd4335e76e587caf1b4168035a6ca1c711968938756d742653d480"
AM_REPO="ACE-Music/ACE-Music-V1-Flash"
AM_REVISION="24af681c6be59f85cca8213a898de2e0b854ea04"
AM_COMMON_BYTES=6623209241
AM_ENV_BYTES=4400000000
AM_DIR="$EXTERNAL_DIR/acemusic"
# a uv sync failure that is the connection or the disk, not "vLLM cannot be installed here" (desktop/src/bootstrap/components.js)
AM_NETWORK_OR_DISK='network timeout|timed out|error sending request|request failed after [0-9]+ retries|connection (reset|refused|closed|aborted)|tcp connect error|dns error|failed to lookup address|could not resolve host|name resolution|network is unreachable|no route to host|error decoding response body|no space left on device|not enough space on the disk|os error (28|112)([^0-9]|$)'

am_lm_folder() { case "$1" in int4) echo lm-int4 ;; bf16) echo lm ;; fp8) echo lm-fp8 ;; esac; }
am_lm_bytes() { case "$1" in int4) echo 1979654567 ;; bf16) echo 3931408909 ;; fp8) echo 2561005174 ;; esac; }

# A model folder is whole: config.json and a .safetensors file, and no unfinished download of it left by
# "hf download --local-dir" (models/.cache/huggingface/download/<folder>/*.incomplete); the backend checks the same.
am_folder_ok() {
  local dir="$AM_DIR/models/$1"
  [[ -f "$dir/config.json" ]] || return 1
  compgen -G "$dir/*.safetensors" >/dev/null || return 1
  [[ -z "$(find "$AM_DIR/models/.cache/huggingface/download/$1" -name '*.incomplete' -print -quit 2>/dev/null)" ]]
}
am_vllm_installed() { compgen -G "$AM_DIR/src/.venv/lib/python3.*/site-packages/vllm/__init__.py" >/dev/null; }

# am_sync extra... : uv sync --frozen against upstream's uv.lock on a uv-managed Python 3.13 (never a system Python
# that may later be removed or upgraded), the output in the log
am_sync() {
  local args=(sync --frozen --python 3.13) x
  for x in "$@"; do args+=(--extra "$x"); done
  run_step "$(t "Окружение Python для ACE Music (${*}), ~4,4 ГБ" "The Python environment for ACE Music (${*}), ~4.4 GB")" ace-music-env \
    env UV_PYTHON_PREFERENCE=only-managed bash -c 'cd "$1" && shift && "$@"' _ "$AM_DIR/src" "$UV_BIN" "${args[@]}"
}

install_ace_music() {
  local src="$AM_DIR/src" models="$AM_DIR/models" dl="$AM_DIR/dl" patch="$PATCHES_DIR/ace-music.patch"
  local version wanted patched=0 source_changed=0 want_vllm=0 lms=() lm missing=0 free folders=() include=() f
  version="$(app_version)"
  # the language models: the ones asked for, else the ones on disk, else INT4
  local picked="${ACE_MUSIC_LMS:-}"
  for lm in ${picked//,/ }; do
    case "$lm" in int4|bf16|fp8) lms+=("$lm") ;; *) warn "$(t "Неизвестная языковая модель ACE Music: $lm (есть int4, bf16, fp8)." "Unknown ACE Music language model: $lm (there are int4, bf16, fp8).")"; return 1 ;; esac
  done
  if (( ${#lms[@]} == 0 )); then for lm in int4 bf16 fp8; do am_folder_ok "$(am_lm_folder "$lm")" && lms+=("$lm"); done; fi
  (( ${#lms[@]} == 0 )) && lms=(int4)
  for lm in "${lms[@]}"; do [[ "$lm" != bf16 ]] && want_vllm=1; done
  wanted="$( { printf '%s\n' "$AM_COMMIT"; cat "$patch"; } | sha1sum | cut -c1-12)"
  [[ -f "$src/.remiqora-patched" && "$(tr -d '\r\n ' < "$src/.remiqora-patched")" == "$wanted" ]] && patched=1

  # free space for what is still missing, plus a third for unpacking and caches (as the desktop app asks)
  [[ -f "$AM_DIR/bin/acemusic" && "$(cat "$AM_DIR/bin/.remiqora-tag" 2>/dev/null)" == "$AM_TAG" ]] || missing=$(( missing + AM_BIN_BYTES ))
  (( patched )) || missing=$(( missing + AM_SOURCE_BYTES ))
  [[ -x "$src/.venv/bin/python" ]] || missing=$(( missing + AM_ENV_BYTES ))
  if [[ "${SKIP_WEIGHTS:-0}" != 1 ]]; then
    [[ -f "$models/config.json" ]] && am_folder_ok dit && am_folder_ok decoder || missing=$(( missing + AM_COMMON_BYTES ))
    for lm in "${lms[@]}"; do am_folder_ok "$(am_lm_folder "$lm")" || missing=$(( missing + $(am_lm_bytes "$lm") )); done
  fi
  mkdir -p "$AM_DIR" "$dl"
  free="$(df -Pk "$AM_DIR" 2>/dev/null | awk 'NR==2 {print $4 * 1024}')"
  if [[ -n "$free" ]] && (( missing > 0 && free < missing * 13 / 10 )); then
    warn "$(t "Не хватает места: нужно около $(( missing * 13 / 10 / 1000000000 )) ГБ, свободно $(( free / 1000000000 )) ГБ." "Not enough free space: about $(( missing * 13 / 10 / 1000000000 )) GB is needed, $(( free / 1000000000 )) GB is free.")"
    return 1
  fi

  # -- the service binary
  if [[ -f "$AM_DIR/bin/acemusic" && "$(cat "$AM_DIR/bin/.remiqora-tag" 2>/dev/null)" == "$AM_TAG" ]]; then
    ok "$(t 'Сервис acemusic на месте' 'The acemusic service is in place')"
  else
    fetch_pinned "$AM_BIN_URL" "$dl/acemusic-linux-x86_64.tar.gz" "$AM_BIN_BYTES" "$AM_BIN_SHA256" || return 1
    rm -rf "$dl/bin-extract" && mkdir -p "$dl/bin-extract" "$AM_DIR/bin"
    tar -xzf "$dl/acemusic-linux-x86_64.tar.gz" -C "$dl/bin-extract" || return 1
    f="$(find "$dl/bin-extract" -type f -name acemusic -print -quit)"
    [[ -n "$f" ]] || { warn "$(t 'В архиве нет acemusic.' 'The archive has no acemusic.')"; return 1; }
    cp "$f" "$AM_DIR/bin/acemusic" && chmod 755 "$AM_DIR/bin/acemusic" || return 1
    printf '%s' "$AM_TAG" > "$AM_DIR/bin/.remiqora-tag"
    rm -rf "$dl/bin-extract" "$dl/acemusic-linux-x86_64.tar.gz"
    ok "$(t "Сервис acemusic установлен ($AM_TAG)" "The acemusic service is installed ($AM_TAG)")"
  fi

  # -- the source at the pinned commit, patched. A changed patch (or commit) unpacks it again; the environment stays.
  if (( patched )); then
    ok "$(t 'Исходники на месте, патч применён' 'The source is in place, the patch applied')"
  else
    [[ -f "$src/.remiqora-patched" ]] && note "$(t 'Вышла новая версия патча: накладываю заново (окружение и модели остаются).' 'A newer patch: applying it again (the environment and the models stay).')"
    fetch_pinned "$AM_SOURCE_URL" "$dl/ACE-Music-V1-Flash-$AM_COMMIT.tar.gz" "$AM_SOURCE_BYTES" "$AM_SOURCE_SHA256" || return 1
    local tmp="$src.tmp" name
    # a re-patch that was cut short may have left the environment and its records in the temporary folder
    if [[ -d "$tmp" ]]; then
      mkdir -p "$src"
      for name in .venv .remiqora-extras .remiqora-no-vllm; do
        [[ -e "$tmp/$name" && ! -e "$src/$name" ]] && { mv "$tmp/$name" "$src/$name" || return 1; }
      done
      rm -rf "$tmp"
    fi
    mkdir -p "$tmp"
    tar -xzf "$dl/ACE-Music-V1-Flash-$AM_COMMIT.tar.gz" -C "$tmp" --strip-components=1 || return 1
    # external/ sits inside Remiqora's own git checkout: without the ceiling, git apply would take the patch's paths as
    # that repository's and skip them all with exit code 0. The reverse check proves the patch is in.
    GIT_CEILING_DIRECTORIES="$AM_DIR" git -C "$tmp" apply --whitespace=nowarn "$patch" >&2 || { warn "$(t "Патч не наложился: $patch" "The patch did not apply: $patch")"; return 1; }
    GIT_CEILING_DIRECTORIES="$AM_DIR" git -C "$tmp" apply --check --reverse "$patch" >&2 || { warn "$(t "Патч не наложился: $patch" "The patch did not apply: $patch")"; return 1; }
    rm -f "$src/.remiqora-patched"
    # the environment and the records go with the new source (every entry the new source does not have)
    if [[ -d "$src" ]]; then
      for name in "$src"/* "$src"/.[!.]*; do
        [[ -e "$name" && ! -e "$tmp/$(basename "$name")" ]] && { mv "$name" "$tmp/" || return 1; }
      done
    fi
    printf '%s' "$wanted" > "$tmp/.remiqora-patched"
    rm -rf "$src" && mv "$tmp" "$src" || return 1
    rm -f "$dl/ACE-Music-V1-Flash-$AM_COMMIT.tar.gz"
    source_changed=1
    ok "$(t "Исходники $AM_TAG готовы" "The $AM_TAG source is ready")"
  fi

  # -- the environment, with vLLM unless BF16 is the only language model. If vLLM cannot be installed (not the
  # connection, not the disk), the environment is made without it and BF16 comes instead; a marker with the commit
  # and Remiqora's version says so, and the next Remiqora version tries vLLM again (the desktop app does the same).
  local recorded="" extras=(pytorch) keep_on_failure=0 retry_vllm=0 need_sync=0 log="$LOGS_DIR/ace-music-env.log"
  [[ -f "$src/.remiqora-extras" ]] && recorded="+$(tr -d '\r\n ' < "$src/.remiqora-extras")+"
  if (( want_vllm )) || [[ "$recorded" == *+vllm+* ]]; then extras+=(vllm); fi
  if [[ -f "$src/.remiqora-no-vllm" ]]; then
    [[ "$(cat "$src/.remiqora-no-vllm")" != "$(printf '%s\n%s\n' "$AM_COMMIT" "$version")" ]] && retry_vllm=1
    [[ -x "$src/.venv/bin/python" ]] && ! am_vllm_installed && am_folder_ok lm && keep_on_failure=1
  fi
  (( source_changed || retry_vllm )) && need_sync=1
  [[ -x "$src/.venv/bin/python" ]] || need_sync=1
  for f in "${extras[@]}"; do [[ "$recorded" == *+"$f"+* ]] || need_sync=1; done
  if (( ! need_sync )); then
    ok "$(t 'Окружение на месте' 'The environment is in place')"
  else
    rm -f "$src/.remiqora-extras"
    if am_sync "${extras[@]}"; then
      rm -f "$src/.remiqora-no-vllm"
    elif [[ " ${extras[*]} " == *" vllm "* ]] && ! grep -Eiq "$AM_NETWORK_OR_DISK" "$log"; then
      warn "$(t 'vLLM не установился: делаю окружение без него, языковая модель будет работать через Transformers (BF16), в 3–4 раза медленнее.' 'vLLM could not be installed: making the environment without it; the language model will run in Transformers (BF16), 3 to 4 times slower.')"
      am_sync pytorch || return 1
      printf '%s\n%s\n' "$AM_COMMIT" "$version" > "$src/.remiqora-no-vllm"
    elif [[ " ${extras[*]} " == *" vllm "* ]] && (( keep_on_failure )); then
      warn "$(t 'vLLM сейчас не установить (соединение или место на диске): оставляю окружение без него.' 'vLLM cannot be installed now (the connection or the disk): keeping the environment without it.')"
      # uv puts back from its cache, offline, whatever the failed sync changed
      run_step "$(t 'Окружение без vLLM' 'The environment without vLLM')" ace-music-env-offline \
        env UV_PYTHON_PREFERENCE=only-managed bash -c 'cd "$1" && shift && "$@"' _ "$src" "$UV_BIN" sync --frozen --python 3.13 --extra pytorch --offline || return 1
      printf '%s\n%s\n' "$AM_COMMIT" "$version" > "$src/.remiqora-no-vllm"
    else
      return 1
    fi
    (IFS=+; printf '%s' "${extras[*]}" > "$src/.remiqora-extras")
    ok "$(t 'Окружение готово' 'The environment is ready')"
  fi

  # -- the weights, by the environment's own Hugging Face CLI (hf_xet comes with it) at the pinned revision. Without
  # vLLM only Transformers runs the language model, and it needs BF16: it comes instead of the vLLM-only ones.
  am_vllm_installed || lms=(bf16)
  folders=(dit decoder)
  for lm in "${lms[@]}"; do folders+=("$(am_lm_folder "$lm")"); done
  local complete=1
  [[ -f "$models/config.json" ]] || complete=0
  for f in "${folders[@]}"; do am_folder_ok "$f" || complete=0; done
  if (( complete )); then
    ok "$(t 'Модели на месте:' 'The models are in place:') ${folders[*]}"
  elif [[ "${SKIP_WEIGHTS:-0}" == 1 ]]; then
    note "$(t 'Модели пропущены (SKIP_WEIGHTS=1): их можно скачать на странице «Модели».' 'Models skipped (SKIP_WEIGHTS=1): download them on the Models page.')"
    return 1
  else
    mkdir -p "$models"
    include=(--include config.json)
    for f in "${folders[@]}"; do include+=(--include "$f/*"); done
    # a download cut short is picked up where it stopped on the next run
    if [[ "${REMIQORA_DOWNLOAD_SOURCE:-auto}" == mirror ]] ||
      ! run_step "$(t "Скачиваю модели (${folders[*]}) с Hugging Face" "Downloading the models (${folders[*]}) from Hugging Face")" ace-music-models \
      env HF_HUB_DISABLE_TELEMETRY=1 "$src/.venv/bin/hf" download "$AM_REPO" --revision "$AM_REVISION" --local-dir "$models" "${include[@]}"; then
      # Hugging Face cannot be reached: file by file, each checked, so from a mirror too
      [[ "${REMIQORA_DOWNLOAD_SOURCE:-auto}" != official ]] || return 1
      run_step "$(t 'Скачиваю модели по одному файлу, с проверкой' 'Downloading the models file by file, each checked')" ace-music-models-files \
        "$PYTHON_BIN" -I "$FETCHER" ace-music --out "$models" config.json "${folders[@]}" || return 1
    fi
    for f in "${folders[@]}"; do
      am_folder_ok "$f" || { warn "$(t "Модели скачались не полностью: $f" "The models did not download completely: $f")"; return 1; }
    done
    ok "$(t 'Модели скачаны' 'The models are downloaded')"
  fi
  am_vllm_installed || note "$(t 'Без vLLM: языковая модель работает через Transformers (BF16), в 3–4 раза медленнее.' 'Without vLLM: the language model runs in Transformers (BF16), 3 to 4 times slower.')"
  return 0
}

# Started by this script: its record of the service (written first) or of the patched source is there. A folder with
# neither was set up by hand (a git checkout, a link to another install): it is left exactly as it is.
am_started=0
[[ -f "$AM_DIR/bin/.remiqora-tag" || -f "$AM_DIR/src/.remiqora-patched" ]] && am_started=1
if [[ "$(uname -m)" != x86_64 ]]; then
  note "$(t 'Недоступен на этой платформе: сборка ACE Music для Linux есть только для x86-64.' 'Not available on this platform: ACE Music is built for Linux x86-64 only.')"
elif (( ! am_started )) && [[ -d "$AM_DIR" && -n "$(ls -A "$AM_DIR" 2>/dev/null)" ]]; then
  ok "$(t 'Установлен вручную, оставляю как есть' 'Set up by hand, left as it is')"
  info 'ACE_MUSIC_DIR' "$AM_DIR"
else
  want="${ACE_MUSIC:-}"
  (( am_started )) && [[ "$want" != 0 ]] && want=1
  if [[ -z "$want" ]]; then
    note "$(t 'Песни с вокалом из описания и текста, кавер по нотам. Отдельный движок, пока тестовый; нужно около 13 ГБ видеопамяти.' 'Songs with vocals from a description and lyrics, covers from the notes. A separate engine, still a test one; it needs about 13 GB of video memory.')"
    answer="$(ask "$(t 'Поставить сейчас? (y/N)' 'Install it now? (y/N)')" N)"
    [[ "$answer" =~ ^[yYдД] ]] && want=1 || want=0
  fi
  if [[ "$want" == 1 ]]; then
    note "$(t 'Модели под лицензией ACE Music v1 Flash Community License:' 'The models are under the ACE Music v1 Flash Community License:') https://huggingface.co/$AM_REPO/blob/$AM_REVISION/LICENSE"
    # a failure here does not stop the rest of the install: the next run picks up where this one stopped
    if install_ace_music; then
      ok "$(t 'ACE Music готов' 'ACE Music is ready')"
    else
      warn "$(t 'ACE Music поставлен не полностью: запустите скрипт ещё раз (загрузки продолжатся).' 'ACE Music is not fully installed: run the script again (downloads continue).')"
    fi
  else
    note "$(t 'Позже: ACE_MUSIC=1 ./setup_linux.sh' 'Later: ACE_MUSIC=1 ./setup_linux.sh')"
  fi
fi

# ---------------------------------------------------------------- backend/.env
step "$(t 'Настройки сервера (backend/.env)' 'Server settings (backend/.env)')"
FFMPEG_BIN_DIR="$(dirname "$(command -v ffmpeg)")"
CUDA_BIN_DIR="$(dirname "$(command -v "$NVCC_BIN")")"
# NVIDIA's packages put the libraries in lib64 (lib is missing or a stub there)
CUDA_PREFIX="$(cd "$CUDA_BIN_DIR/.." && pwd)"
if [[ -z "${CUDA_LIB_DIR:-}" ]]; then
  if [[ -d "$CUDA_PREFIX/lib64" ]]; then CUDA_LIB_DIR="$CUDA_PREFIX/lib64"; else CUDA_LIB_DIR="$CUDA_PREFIX/lib"; fi
fi
cat > "$ROOT/backend/.env" <<ENV
ACE_STEP_DIR=$ACE_DIR
YUE2_DIR=$AUDIOCPP_DIR
DEMUCS_DIR=$DEMUCS_DIR
STABLE_AUDIO_DIR=$STABLE_AUDIO_DIR
FFMPEG_BIN_DIR=$FFMPEG_BIN_DIR
CUDA_BIN_DIR=$CUDA_BIN_DIR
CUDA_LIB_DIR=$CUDA_LIB_DIR
UV_BIN=$UV_BIN
ACE_STEP_DEVICE=${ACE_STEP_DEVICE:-}
YUE2_SERVER_HOST=127.0.0.1
YUE2_SERVER_PORT=$YUE2_PORT
YUE2_DEVICE=${YUE2_DEVICE:-}
STABLE_AUDIO_DEVICE=${STABLE_AUDIO_DEVICE:-}
ENV
ok "$(t 'Записан backend/.env' 'Wrote backend/.env')"
info 'ACE_STEP_DIR' "$ACE_DIR"
info 'YUE2_DIR    ' "$AUDIOCPP_DIR"
info 'CUDA_LIB_DIR' "$CUDA_LIB_DIR"

# ---------------------------------------------------------------- done
printf '\n'; rule
printf '  %s %s\n' "$(c "$C_GREEN" '✓' b)" "$(c "$C_GREEN" "$(t 'Установка завершена.' 'Install finished.')" b)"
printf '  %s%s\n' "$(t 'Запуск: ' 'Start: ')" "$(c "$C_CYAN" './prod_run_linux.sh' b)"
note "$(t 'Модели ACE-Step скачаются сами при первой генерации.' "ACE-Step's models download by themselves on the first generation.")"
wait_close
