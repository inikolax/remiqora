'use strict';
// The optional parts a user picks on the first run (and can add later from the app):
//   yue2    - the audio.cpp engine and the YuE2 / SheetSage2 / MuScriptor weights, in one or both precisions;
//   demucs  - stem separation;
//   aceBase - ACE-Step's base model, which the editor's AI arranger needs to add parts;
//   aceXl   - ACE-Step's XL base model (about 20 GB): better parts, but it wants a 16 GB card or more;
//   stableAudio - the Stable Audio 3 server environment, and the checkpoints picked with it (sa3Models). They are
//             gated on Hugging Face: the first-run screen takes the user's token and checks it before the download;
//   assistant - the prompt assistant's environment; its model comes from the app's Models page;
//   cover   - album covers: stable-diffusion.cpp's sd-server and the Z-Image Turbo weights (about 10 GB), in the
//             layout the backend reads (backend/app/engine_parts.py), so its Models page shows them installed;
//   aceMusic - ACE Music V1 Flash: its service binary, the audio.cpp build of its tools, its source and Python environment (with vLLM on Windows) and its
//             weights, with the language models picked (aceMusicLms: int4, bf16, fp8). Offered on Windows and on Apple
//             silicon, where MLX runs it: there the language model is fixed (manifest "aceMusic.mlx") and not picked.
// ACE-Step itself and the tools are always installed. Nothing already on disk is ever unselected or removed:
// the selection is widened by what is installed, so a later run can only add.
const fs = require('node:fs');
const path = require('node:path');
const { IS_WINDOWS, PLATFORM } = require('../paths');
const MANIFEST = require('../../manifest.json');

const PRECISIONS = ['q8_0', 'q4_0', 'bf16'];
// what installs from before the picker had: bf16 is only ever added by choice (it is the largest file)
const LEGACY_PRECISIONS = ['q8_0', 'q4_0'];
const SA3_MODELS = ['medium', 'small-music', 'small-sfx'];
const FEATURE_IDS = ['yue2', 'demucs', 'aceBase', 'aceXl', 'stableAudio', 'assistant', 'cover', 'aceMusic'];
// ACE Music's language models, in the order the screen lists them: INT4 for vLLM (the default), BF16 for the
// Transformers runtime (no vLLM), FP8 for vLLM.
const ACE_MUSIC_LMS = ['int4', 'bf16', 'fp8'];
const ACE_MUSIC_DEFAULT_LMS = ['int4'];
// the ones only vLLM runs: without vLLM in the environment they are of no use
const ACE_MUSIC_VLLM_LMS = ['int4', 'fp8'];

/** Which components each feature brings. */
const FEATURE_COMPONENTS = { yue2: ['engine', 'weights'], demucs: ['demucs'], aceBase: ['ace-base-model'], aceXl: ['ace-xl-model'], stableAudio: ['stable-audio', 'sa3-models'], assistant: ['prompt-assistant'], cover: ['cover-server', 'cover-models'], aceMusic: ['ace-music-bin', 'ace-music-audiocpp', 'ace-music-env', 'ace-music-models'] };

/**
 * First-run defaults: everything but the arranger's base models and Stable Audio 3, YuE2 in q8_0 only. Covers start
 * off here; the first-run screen ticks them on a card with enough memory (8 GB) and on Apple Silicon.
 */
const DEFAULT_SELECTION = Object.freeze({ yue2: true, yue2Precisions: ['q8_0'], demucs: true, aceBase: false, aceXl: false, stableAudio: false, sa3Models: [], assistant: false, cover: false, aceMusic: false, aceMusicLms: [] });

/** Covers need a pinned sd.cpp build for the platform. */
const coverOffered = (manifest, platform) => !!(manifest.cover && manifest.cover.assets[platform]);

/** ACE Music is offered where the manifest says so (Windows, Apple silicon): it has to have a pinned binary there too. */
const aceMusicOffered = (manifest, platform) => !!(manifest.aceMusic && manifest.aceMusic.offered.includes(platform) && manifest.aceMusic.assets[platform]);

/**
 * ACE Music runs on MLX on this platform (Apple silicon): its language model is the one MLX quantized ahead of time,
 * with the draft model (manifest "aceMusic.mlx"), so there is no language model to pick and no vLLM.
 */
const aceMusicMlx = (manifest, platform) => !!(manifest.aceMusic && manifest.aceMusic.mlx && manifest.aceMusic.mlx.platforms.includes(platform));

/** What ACE Music's Python environment takes on the platform: its own estimate where it has one (MLX), else the CUDA one. */
const aceMusicEnvBytes = (manifest, platform) => (manifest.aceMusic.env[platform] && manifest.aceMusic.env[platform].approxBytes) || manifest.aceMusic.env.approxBytes;

/** ACE Music's paths, as the backend reads them (config.ACE_MUSIC_BIN, ACE_MUSIC_PYTHON, ACE_MUSIC_MODELS_DIR). */
const aceMusicBin = (L) => path.join(L.aceMusic, 'bin', IS_WINDOWS ? 'acemusic.exe' : 'acemusic');
const aceMusicPython = (L) => path.join(L.aceMusic, 'src', '.venv', IS_WINDOWS ? 'Scripts' : 'bin', IS_WINDOWS ? 'python.exe' : 'python');
const aceMusicModels = (L) => path.join(L.aceMusic, 'models');
/** The folder of ACE Music's own audio.cpp build (config.ACE_MUSIC_AUDIOCPP_SERVER is the server in it). */
const aceMusicAudiocpp = (L) => path.join(L.aceMusic, 'audiocpp');

/** The download of that build. The CUDA libraries are not counted when `sharedRuntime`: the YuE2 engine brings the same files. */
function aceMusicAudiocppBytes(manifest, platform, sharedRuntime) {
  const { assets, vad } = manifest.aceMusic.audiocpp;
  const asset = assets[platform];
  if (!asset) return 0;
  return asset.bytes + vad.bytes + (asset.runtime && !sharedRuntime ? asset.runtime.bytes : 0);
}
/** vLLM in ACE Music's environment (config.ACE_MUSIC_VLLM_MARKER): without it only the BF16 model can run. */
function aceMusicHasVllm(L) {
  const venv = path.join(L.aceMusic, 'src', '.venv');
  if (IS_WINDOWS) return fs.existsSync(path.join(venv, 'Lib', 'site-packages', 'vllm', '__init__.py'));
  try {
    return fs.readdirSync(path.join(venv, 'lib')).some((py) => fs.existsSync(path.join(venv, 'lib', py, 'site-packages', 'vllm', '__init__.py')));
  } catch { return false; }
}

/**
 * Written by the installer when vLLM could not be installed and the environment was made without it: the pinned
 * commit and the app version, so a later app version tries vLLM again.
 */
const aceMusicNoVllmMarker = (L) => path.join(L.aceMusic, 'src', '.remiqora-no-vllm');

/**
 * A model folder of ACE Music is whole: its config.json and a .safetensors file are there, and Hugging Face's
 * downloader (hf download --local-dir) has no unfinished file of it under models/.cache/huggingface/download.
 */
function aceMusicFolderComplete(L, folder) {
  const dir = path.join(aceMusicModels(L), folder);
  let names;
  try { names = fs.readdirSync(dir); } catch { return false; }
  if (!names.includes('config.json') || !names.some((n) => n.endsWith('.safetensors'))) return false;
  const partial = path.join(aceMusicModels(L), '.cache', 'huggingface', 'download', folder);
  const unfinished = (d) => {
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { return false; }
    return entries.some((e) => (e.isDirectory() ? unfinished(path.join(d, e.name)) : e.name.endsWith('.incomplete')));
  };
  return !unfinished(partial);
}

/** The language models on disk, by id (int4, bf16, fp8); none on MLX, where the language model is not picked. */
function aceMusicLmsInstalled(L, manifest = MANIFEST, platform = PLATFORM) {
  if (!manifest.aceMusic || aceMusicMlx(manifest, platform)) return [];
  return ACE_MUSIC_LMS.filter((id) => aceMusicFolderComplete(L, manifest.aceMusic.lms[id].folder));
}

/**
 * ACE Music can start: the same test as the backend's features.has_ace_music(). It needs a language model it can
 * run: BF16 (Transformers), or any of them with vLLM in the environment. INT4 alone without vLLM is not an install.
 * On MLX: the 4-bit language model MLX quantized ahead of time, or the BF16 one it quantizes as it loads; the draft
 * model only speeds it up.
 */
function aceMusicInstalled(L, manifest = MANIFEST, platform = PLATFORM) {
  if (!manifest.aceMusic) return false;
  const base = fs.existsSync(aceMusicBin(L)) && fs.existsSync(aceMusicPython(L))
    && fs.existsSync(path.join(aceMusicModels(L), 'config.json'))
    && manifest.aceMusic.common.folders.every((f) => aceMusicFolderComplete(L, f));
  if (aceMusicMlx(manifest, platform)) return base && [manifest.aceMusic.mlx.folders[0], manifest.aceMusic.lms.bf16.folder].some((f) => aceMusicFolderComplete(L, f));
  const lms = aceMusicLmsInstalled(L, manifest, platform);
  return base && (lms.includes('bf16') || (lms.length > 0 && aceMusicHasVllm(L)));
}

/**
 * The language models a saved pick asks for once ACE Music is installed: the ones on disk, so a model removed on the
 * app's Models page is not downloaded again by a later run. The vLLM-only ones picked stay while the environment is
 * without vLLM (they were left out for that, and come with vLLM after an app update). Before ACE Music is installed
 * (a first install stopped half way) the pick stays as it is. A model ticked on the add screen is saved after this.
 */
function settledAceMusicLms(picked, installed, L) {
  const lms = Array.isArray(picked) ? picked : [];
  if (!installed.aceMusic) return lms;
  const waiting = fs.existsSync(aceMusicNoVllmMarker(L)) && !aceMusicHasVllm(L) ? lms.filter((m) => ACE_MUSIC_VLLM_LMS.includes(m)) : [];
  const keep = new Set([...installed.aceMusicLms, ...waiting]);
  return ACE_MUSIC_LMS.filter((m) => keep.has(m));
}

/** The cover engine's server binary, where the backend looks for it (config.SDCPP_BIN). */
const sdServerPath = (L) => path.join(L.sdcpp, 'bin', IS_WINDOWS ? 'sd-server.exe' : 'sd-server');

/** A weight file is there when it has the pinned size: the backend checks it the same way (engine_parts._cover_file_ok). */
function coverModelInstalled(L, model) {
  try { return fs.statSync(path.join(L.sdcpp, 'models', model.name)).size === model.bytes; } catch { return false; }
}

/** The Stable Audio 3 checkpoints a platform can run: `medium` needs CUDA, so a Mac gets the small ones. */
function sa3Offered(manifest, platform) {
  return SA3_MODELS.filter((m) => !(manifest.stableAudio.models[m].gpuOnly && platform.startsWith('darwin')));
}

/** Ticked with Stable Audio 3: the model the app warms up (medium where it runs) and the sound model for samples. */
function sa3Defaults(manifest, platform) {
  const offered = sa3Offered(manifest, platform);
  return (offered.includes('medium') ? ['medium', 'small-sfx'] : ['small-music', 'small-sfx']).filter((m) => offered.includes(m));
}

/** A checkpoint is there when a snapshot in the Hugging Face cache has every file the engine loads (sa3_server/specs.py). */
function sa3ModelInstalled(L, manifest, id) {
  const snapshots = path.join(L.hfHome, 'hub', `models--${manifest.stableAudio.models[id].repo.replace('/', '--')}`, 'snapshots');
  let names;
  try { names = fs.readdirSync(snapshots); } catch { return false; }
  return names.some((s) => manifest.stableAudio.requiredFiles.every((f) => fs.existsSync(path.join(snapshots, s, f))));
}

/** What is on disk now, checked the way the backend checks it (backend/app/features.py). */
function detectInstalled(L, manifest = MANIFEST, platform = PLATFORM) {
  const models = path.join(L.yue2, 'models', 'Yue2-3B-GGUF');
  const precisions = PRECISIONS.filter((p) => fs.existsSync(path.join(models, `yue2-3b-${p}.gguf`)));
  const server = path.join(L.yue2Bin, IS_WINDOWS ? 'audiocpp_server.exe' : 'audiocpp_server');
  return {
    yue2: fs.existsSync(server) && precisions.length > 0,
    yue2Precisions: precisions,
    demucs: fs.existsSync(path.join(L.demucs, '.venv')),
    aceBase: fs.existsSync(path.join(L.aceStep, 'checkpoints', 'acestep-v15-base', 'model.safetensors')),
    aceXl: fs.existsSync(path.join(L.aceStep, 'checkpoints', 'acestep-v15-xl-base', 'model-00004-of-00004.safetensors')),
    stableAudio: fs.existsSync(path.join(L.stableAudio, '.venv')),
    sa3Models: SA3_MODELS.filter((m) => sa3ModelInstalled(L, manifest, m)),
    assistant: fs.existsSync(path.join(L.promptAssistant, '.venv')),
    cover: fs.existsSync(sdServerPath(L)) && manifest.cover.models.every((m) => coverModelInstalled(L, m)),
    aceMusic: aceMusicInstalled(L, manifest, platform),
    aceMusicLms: aceMusicLmsInstalled(L, manifest, platform),
  };
}

/**
 * A saved selection widened by what is installed. With no saved selection: an install made before the choice
 * existed (it has a state.json) installed everything, so it keeps everything; a fresh one gets the defaults.
 */
function resolveSelection(saved, installed, { legacyInstall = false } = {}) {
  const base = saved && typeof saved === 'object'
    ? saved
    : legacyInstall ? { yue2: true, yue2Precisions: [...LEGACY_PRECISIONS], demucs: true, aceBase: installed.aceBase, aceXl: installed.aceXl, stableAudio: installed.stableAudio, assistant: installed.assistant, cover: !!installed.cover, aceMusic: !!installed.aceMusic } : DEFAULT_SELECTION;
  const precisions = new Set([...(Array.isArray(base.yue2Precisions) ? base.yue2Precisions : []), ...installed.yue2Precisions]);
  // the checkpoints count only with Stable Audio itself picked; the ones on disk always do
  const sa3 = new Set([...(base.stableAudio && Array.isArray(base.sa3Models) ? base.sa3Models : []), ...(installed.sa3Models || [])]);
  // ACE Music's language models count only with ACE Music itself picked; the ones on disk always do
  const lms = new Set([...(base.aceMusic && Array.isArray(base.aceMusicLms) ? base.aceMusicLms : []), ...(installed.aceMusicLms || [])]);
  const sel = {
    yue2: !!base.yue2 || installed.yue2,
    yue2Precisions: PRECISIONS.filter((p) => precisions.has(p)),
    demucs: !!base.demucs || installed.demucs,
    aceBase: !!base.aceBase || installed.aceBase,
    aceXl: !!base.aceXl || installed.aceXl,
    stableAudio: !!base.stableAudio || installed.stableAudio,
    sa3Models: SA3_MODELS.filter((m) => sa3.has(m)),
    assistant: !!base.assistant || installed.assistant,
    // a saved pick from before covers existed has no such key: not picked, unless on disk (no surprise 10 GB)
    cover: !!base.cover || !!installed.cover,
    // a saved pick from before ACE Music existed has no such key: not picked, unless on disk
    aceMusic: !!base.aceMusic || !!installed.aceMusic,
    aceMusicLms: ACE_MUSIC_LMS.filter((m) => lms.has(m)),
  };
  // YuE2 without a precision cannot run: fall back to q8_0.
  if (sel.yue2 && sel.yue2Precisions.length === 0) sel.yue2Precisions = ['q8_0'];
  // ACE Music without a language model cannot run: INT4, as the screen ticks it.
  if (sel.aceMusic && sel.aceMusicLms.length === 0) sel.aceMusicLms = [...ACE_MUSIC_DEFAULT_LMS];
  return sel;
}

/** The weight packages to install for a selection, in the manifest's order (its version string depends on it). */
function weightPackages(manifest, selection) {
  const w = manifest.weights;
  const mains = selection.yue2Precisions.map((p) => w.precisions[p].package);
  return w.packageOrder.filter((pkg) => mains.includes(pkg) || w.common.includes(pkg));
}

/** Bytes per feature for the selection screen; YuE2's depends on the precisions. */
function featureSizes(manifest, platform, selection) {
  const engine = manifest.engine.assets[platform];
  const engineBytes = engine ? engine.files.reduce((a, f) => a + f.bytes, 0) : 0;
  const w = manifest.weights;
  return {
    yue2: engineBytes + w.commonBytes + selection.yue2Precisions.reduce((a, p) => a + w.precisions[p].bytes, 0),
    precisions: Object.fromEntries(PRECISIONS.map((p) => [p, w.precisions[p].bytes])),
    demucs: manifest.demucs.approxBytes,
    aceBase: manifest.aceBaseModel.approxBytes,
    aceXl: manifest.aceXlModel.approxBytes,
    stableAudio: manifest.stableAudio.approxBytes + sa3Bytes(manifest, selection.sa3Models),
    sa3Models: Object.fromEntries(SA3_MODELS.map((m) => [m, manifest.stableAudio.models[m].bytes])),
    assistant: manifest.promptAssistant.approxBytes,
    cover: coverBytes(manifest, platform),
    aceMusic: aceMusicBytes(manifest, platform, selection.aceMusicLms && selection.aceMusicLms.length ? selection.aceMusicLms : ACE_MUSIC_DEFAULT_LMS, !!selection.yue2),
    aceMusicLms: Object.fromEntries(ACE_MUSIC_LMS.map((m) => [m, manifest.aceMusic ? manifest.aceMusic.lms[m].bytes : 0])),
  };
}

/**
 * ACE Music's download for the platform: the binary, the source and environment, the weights and the models picked
 * (on MLX the fixed language model and the draft model instead).
 * With YuE2 (`withYue2`) the CUDA libraries are the ones its engine brings.
 */
function aceMusicBytes(manifest, platform, lms, withYue2 = false) {
  if (!aceMusicOffered(manifest, platform)) return 0;
  const am = manifest.aceMusic;
  const models = aceMusicMlx(manifest, platform) ? am.mlx.bytes : aceMusicLmBytes(manifest, lms);
  return am.assets[platform].bytes + aceMusicAudiocppBytes(manifest, platform, withYue2) + am.source.bytes + aceMusicEnvBytes(manifest, platform) + am.common.bytes + models;
}

const aceMusicLmBytes = (manifest, lms) => (lms || []).reduce((a, m) => a + manifest.aceMusic.lms[m].bytes, 0);

/** The cover engine's download for the platform plus its weights; 0 where it is not offered. */
function coverBytes(manifest, platform) {
  if (!coverOffered(manifest, platform)) return 0;
  return manifest.cover.assets[platform].files.reduce((a, f) => a + f.bytes, 0) + manifest.cover.models.reduce((a, m) => a + m.bytes, 0);
}

const sa3Bytes = (manifest, models) => (models || []).reduce((a, m) => a + manifest.stableAudio.models[m].bytes, 0);

/** Component ids a selection leaves out. */
function excludedComponents(selection) {
  const left = FEATURE_IDS.filter((f) => !selection[f]).flatMap((f) => FEATURE_COMPONENTS[f]);
  if (selection.stableAudio && !(selection.sa3Models || []).length) left.push('sa3-models');
  return left;
}

module.exports = {
  PRECISIONS, LEGACY_PRECISIONS, SA3_MODELS, FEATURE_IDS, FEATURE_COMPONENTS, DEFAULT_SELECTION, ACE_MUSIC_LMS, ACE_MUSIC_DEFAULT_LMS, ACE_MUSIC_VLLM_LMS,
  sa3Offered, sa3Defaults, sa3ModelInstalled, sa3Bytes, coverOffered, coverBytes, coverModelInstalled, sdServerPath,
  aceMusicOffered, aceMusicMlx, aceMusicEnvBytes, aceMusicBytes, aceMusicLmBytes, aceMusicBin, aceMusicPython, aceMusicModels, aceMusicAudiocpp, aceMusicAudiocppBytes, aceMusicHasVllm, aceMusicNoVllmMarker,
  aceMusicFolderComplete, aceMusicLmsInstalled, aceMusicInstalled, settledAceMusicLms,
  detectInstalled, resolveSelection, weightPackages, featureSizes, excludedComponents,
};
