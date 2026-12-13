# Patches for ACE-Step-1.5 and audio.cpp (YuE2)

Remiqora orchestrates two external inference engines that are **not**
vendored into this repository. `setup_models.ps1` clones the original
upstream projects and, for ACE-Step, applies the small patch in this folder
on top, so the engine exposes the extra bits Remiqora's backend actually
calls.

Only functional, API/engine-level changes are patched in. The custom
web-ui folders that used to ship inside each upstream checkout are **not**
needed and are excluded from the patch — Remiqora's own frontend
replaces them entirely.

## ace-step.patch

- Upstream: https://github.com/ace-step/ACE-Step-1.5
- Base commit: `ca1e85f`
- License: MIT
- Adds: `POST /cancel_task` and `POST /cancel_all_tasks` (cooperative
  cancellation for queued/running generation jobs — used by Remiqora's
  cancel button), a couple of job-store/runtime fields needed to support
  it, small LoRA/LoKr training-route additions, and a launch-script fix
  (`PYTHONUTF8=1` in `start_api_server.bat`, so nano-vllm's logging doesn't
  crash on non-English Windows locales).

## audio.cpp (YuE2) — no patch needed

`setup_models.ps1` clones `https://github.com/0xShug0/audio.cpp` (`dev`
branch — YuE2 support is dev-only upstream, not yet on `main`) and pins it
to a specific commit, but applies **no patch**. This used to carry a small
patch that exposed the ABC plan a YuE2 generation actually used (model-built
or caller-supplied) as a response artifact — upstream's `dev` branch has
since implemented the same thing natively (`Yue2RunResult::plan_abc_text` in
`src/models/yue2/pipeline.cpp`, surfaced as a `"score"` artifact in
`src/models/yue2/session.cpp`), which Remiqora's frontend already reads
generically (`frontend/src/api/yue2.ts`, `abcFromResult()`), so the patch
was retired.

Current pinned commit: `04a37f2` (the release tag `v0.9.6`), License: Apache-2.0.
The desktop installer and `setup_models.sh` on macOS download the prebuilt
`v0.9.6` release instead of building; bump both together.

## Regenerating a patch

If you make further changes inside a cloned checkout under `external/`,
regenerate the corresponding patch with:

```sh
git diff <base-commit> HEAD -- . ':(exclude)web-ui' > external/patches/<name>.patch
```

## ace-music.patch

- Upstream: https://github.com/ACE-Music/ACE-Music-V1-Flash
- Base: tag `v0.1.1` (commit `bcd16f8`); the desktop installer fetches that commit's source archive
  (`desktop/manifest.json`, `aceMusic`) and applies this patch with its own patcher, as for ACE-Step.
- Code license: Apache-2.0 (the weights have their own ACE Music v1 Flash Community License)
- Fixes, four files:
  - `acemusic/backend/pytorch/lm_transformers.py`: the portable Transformers language model (`--lm-backend
    transformers`, the one Remiqora falls back to without vLLM) passed its cache as `cache=`; Transformers 5.20 (the
    version in upstream's `uv.lock`) takes `past_key_values=` and silently ignores the unknown keyword, so every decode
    step saw one token without context and the plan came out as noise ("CoT is not valid YAML" / "did not close the
    plan", warm-up failed). With the fix the plan, the music tokens and the warm-up are correct.
  - `acemusic/lm/contract.py`: music tokens the model leaks into a text stage are stripped before the plan's YAML is
    read (the fix of upstream PR #35).
  - `acemusic/lm/stages.py`, `acemusic/options.py`: a `lock_caption` option (upstream issue #38) that keeps the user's
    caption as the plan's caption and conditions the DiT on it.
- Regenerate it from a patched checkout with `git -C <checkout> diff > external/patches/ace-music.patch`;
  `ACE_MUSIC_SRC=<checkout> npm test` in `desktop/` checks that it applies to the pinned commit.
