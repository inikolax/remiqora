#Requires -Version 5.1
<#
Clones the original ACE-Step-1.5 and audio.cpp (YuE2) repositories into external/, applies Remiqora's small patches
on top (see external/patches/README.md), builds/prepares each engine, sets up a Demucs (stem separation) uv project in
external/Demucs, the Stable Audio 3 server environment (external/sa3-server), the prompt assistant, and writes
backend/.env with all of the above plus an auto-detected FFMPEG_BIN_DIR.

Stable Audio 3 weights are downloaded from the app (the Stable Audio 3 page), or here with -StableAudioModels,
e.g. -StableAudioModels small-sfx,medium. The ACE-Step base model the AI arranger needs: -AceBase (asked when the
script runs in a window). Album covers (stable-diffusion.cpp + Z-Image Turbo, ~10.4 GB, into external\sdcpp) are
installed by default; -SkipCovers leaves them out.

ACE Music V1 Flash (~13 GB, about 13 GB of video memory; Windows x64) is optional: -AceMusic installs it without asking
(otherwise the script asks when it runs in a window), into external\acemusic, the folder the backend reads by default
(ACE_MUSIC_DIR). Its language models: -AceMusicLm int4 (the default), bf16, fp8, e.g. -AceMusicLm int4,bf16.

Re-run any time: every step skips work that is already done. A newer ACE-Step patch is applied again on the next run,
keeping the environment and the downloaded models.
#>
param(
    [switch]$SkipStableAudio,
    # Stable Audio 3 checkpoints to download after the environment: medium, small-music, small-sfx and their -base
    # twins. The first three are gated (licence + Hugging Face token, see below).
    [string[]]$StableAudioModels = @(),
    [switch]$SkipPromptAssistant,
    # The prompt assistant's language model to download right away (default: none, the Models page does it),
    # e.g. -PromptAssistantModel Qwen/Qwen3.5-2B
    [string]$PromptAssistantModel = '',
    # The ACE-Step base model (~4.8 GB) for the editor's AI arranger: download it now without asking
    [switch]$AceBase,
    # Leave out the album-cover engine (stable-diffusion.cpp + Z-Image Turbo, ~10.4 GB; the Models page installs it later)
    [switch]$SkipCovers,
    # ACE Music V1 Flash (~13 GB): install it now without asking
    [switch]$AceMusic,
    # ACE Music's language models: int4 (vLLM, the default), bf16 (Transformers, no vLLM needed), fp8 (vLLM)
    [string[]]$AceMusicLm = @(),
    [switch]$SkipBuild,
    # Builds audiocpp_server again although it is there (a build from before the speech model, say); close Remiqora first
    [switch]$RebuildYue2,
    [switch]$SkipWeights
)
$ErrorActionPreference = 'Stop'
# uv gives up on a download that stalls for 30 s; a slow line reaches that on the larger wheels.
if (-not $env:UV_HTTP_TIMEOUT) { $env:UV_HTTP_TIMEOUT = '300' }
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$externalDir = Join-Path $root 'external'
# Resumed and checked downloads, from a mirror when the official site cannot be reached. $env:REMIQORA_DOWNLOAD_SOURCE:
# auto (default), official (never a mirror) or mirror (mirrors first); the mirrors: backend\app\download_mirrors.json.
$fetcher = Join-Path $root 'backend\app\fetcher.py'
$patchesDir = Join-Path $externalDir 'patches'
. (Join-Path $root 'scripts\install_console.ps1')
Select-Language
try { $Host.UI.RawUI.WindowTitle = T 'Remiqora — установка' 'Remiqora — install' } catch { }
Show-Banner (T 'Установка движков и моделей' 'Installing the engines and models')
Update-SessionPath

# A failure ends in one clear red line; the window stays up when the .bat was double-clicked
trap {
    Write-Host ''
    Fail ((T 'Установка остановилась: ' 'The install stopped: ') + $_.Exception.Message)
    Note (T 'Запустите её ещё раз: готовое не делается заново, загрузки продолжатся с того же места.' 'Run it again: what is done stays done, downloads continue where they stopped.')
    Wait-Close
    exit 1
}

$warnings = New-Object System.Collections.Generic.List[string]
function Need([string]$Name, [string]$Hint) {
    if (Get-Command $Name -ErrorAction SilentlyContinue) { return $true }
    Warn ((T "Не найдено: $Name. " "Not found: $Name. ") + $Hint)
    $script:warnings.Add($Name)
    return $false
}
$prereqHint = T 'Запустите setup_prereqs.bat, затем откройте новое окно.' 'Run setup_prereqs.bat, then open a new window.'

function Find-FfmpegBinDir {
    $cmd = Get-Command 'ffmpeg.exe' -ErrorAction SilentlyContinue
    if ($cmd) { return Split-Path -Parent $cmd.Source }
    # Not on PATH yet: setup_prereqs.bat may have just installed it with winget. Look in winget's package folders.
    $searchRoots = @((Join-Path $env:LOCALAPPDATA 'Microsoft\WinGet\Packages'), (Join-Path $env:ProgramFiles 'WinGet\Packages')) | Where-Object { Test-Path $_ }
    foreach ($searchRoot in $searchRoots) {
        $found = Get-ChildItem -Path $searchRoot -Filter 'ffmpeg.exe' -Recurse -ErrorAction SilentlyContinue | Where-Object { $_.FullName -match 'Gyan\.FFmpeg' } | Select-Object -First 1
        if ($found) { return $found.DirectoryName }
    }
    return $null
}

function Get-PatchHash([string]$PatchFile) {
    if (-not $PatchFile) { return 'nopatch' }
    (Get-FileHash -Algorithm SHA1 -LiteralPath $PatchFile).Hash.Substring(0, 12).ToLowerInvariant()
}

# Files a patch adds ("new file mode"): they are removed before the patch is applied again
function Get-PatchNewFiles([string]$PatchFile) {
    $lines = [IO.File]::ReadAllLines($PatchFile)
    $files = @()
    for ($i = 0; $i -lt $lines.Count - 1; $i++) {
        if ($lines[$i] -match '^diff --git a/(.+) b/(.+)$' -and $lines[$i + 1] -like 'new file mode*') { $files += $Matches[2] }
    }
    return $files
}

function Initialize-Repo([string]$DirName, [string]$RepoUrl, [string]$RefName, [string]$PatchFile) {
    $dir = Join-Path $externalDir $DirName
    if (-not (Test-Path $dir)) {
        Note ((T 'Клонирую ' 'Cloning ') + $RepoUrl)
        Invoke-Native git @('clone', '-q', $RepoUrl, $dir)
    }
    # The marker holds the hash of the patch that was applied: a newer patch is applied again on the next run
    $marker = Join-Path $dir '.remiqora-setup-done'
    $wanted = Get-PatchHash $PatchFile
    $applied = if (Test-Path $marker) { ([IO.File]::ReadAllText($marker)).Trim() } else { $null }
    if ($applied -eq $wanted) {
        if ($PatchFile) { Ok (T 'Исходники на месте, патч применён' 'The source is in place, the patch applied') } else { Ok (T 'Исходники на месте' 'The source is in place') }
        return $dir
    }

    Push-Location $dir
    try {
        if ($null -ne $applied -and $PatchFile) {
            Note (T 'Вышла новая версия патча: накладываю заново (окружение и модели остаются).' 'A newer patch: applying it again (the environment and the models stay).')
            # Undo the old patch: files it added go away, tracked files return to the pinned commit. Untracked folders
            # (checkpoints, .venv, LoRAs) are not touched.
            foreach ($rel in Get-PatchNewFiles $PatchFile) {
                $path = Join-Path $dir $rel
                if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path -Force }
            }
        }
        # A plain clone already has every branch's history, so the pinned commit is normally there. No
        # "git fetch origin <sha>": GitHub rejects a raw SHA as a ref name.
        $prev = $ErrorActionPreference
        $ErrorActionPreference = 'Continue'
        git -c advice.detachedHead=false checkout -q --force $RefName 2>$null
        $ok = ($LASTEXITCODE -eq 0)
        if (-not $ok) {
            git fetch -q origin 2>$null
            git -c advice.detachedHead=false checkout -q --force $RefName 2>$null
            $ok = ($LASTEXITCODE -eq 0)
        }
        $ErrorActionPreference = $prev
        if (-not $ok) { throw (T "Не удалось переключиться на $RefName в $dir. Как обновить закреплённую версию: external/patches/README.md." "Could not check out $RefName in $dir. How to bump the pinned commit: external/patches/README.md.") }
        if ($PatchFile) {
            Note ((T 'Накладываю ' 'Applying ') + (Split-Path -Leaf $PatchFile))
            git apply --whitespace=nowarn $PatchFile
            # a native git failure does not stop the script by itself: without this the marker would say "done"
            if ($LASTEXITCODE -ne 0) { throw (T "Патч $PatchFile не наложился на $dir (вывод git выше)." "The patch $PatchFile did not apply to $dir (git output above).") }
        }
        [IO.File]::WriteAllText($marker, $wanted)
        Ok (T "Версия $RefName готова" "Version $RefName is ready")
    } finally {
        Pop-Location
    }
    return $dir
}

function Sync-Project([string]$Dir, [string]$What) {
    Note ((T 'Окружение Python для ' 'The Python environment for ') + $What + (T ': uv sync (вместе с PyTorch для CUDA, может занять время)' ': uv sync (with PyTorch for CUDA, this can take a while)'))
    Push-Location $Dir
    try { Invoke-Native uv @('sync') } finally { Pop-Location }
    Ok (T 'Окружение готово' 'The environment is ready')
}

# ---------------------------------------------------------------- ACE-Step
Step 'ACE-Step 1.5'
Need 'git' $prereqHint | Out-Null
$aceDir = Initialize-Repo 'ACE-Step-1.5' 'https://github.com/ace-step/ACE-Step-1.5.git' 'ca1e85f' (Join-Path $patchesDir 'ace-step.patch')
$haveUv = Need 'uv' $prereqHint
if ($haveUv) { Sync-Project $aceDir 'ACE-Step' }

# ---------------------------------------------------------------- YuE2
Step 'YuE2 (audio.cpp)'
# No patch: upstream's dev branch exposes the ABC plan itself. dev is a moving, sometimes force-pushed branch; if this
# commit disappears, bump it (external/patches/README.md).
$audioCppDir = Initialize-Repo 'audio.cpp' 'https://github.com/0xShug0/audio.cpp.git' '04a37f2' $null
if ($SkipBuild) {
    Note (T 'Сборка пропущена (-SkipBuild).' 'Build skipped (-SkipBuild).')
} else {
    $haveCmake = Need 'cmake' $prereqHint
    $haveNvcc = Need 'nvcc' (T 'Установите CUDA Toolkit: https://developer.nvidia.com/cuda-downloads' 'Install the CUDA Toolkit: https://developer.nvidia.com/cuda-downloads')
    $server = Join-Path $audioCppDir 'build\windows-cuda-release\bin\audiocpp_server.exe'
    if ((Test-Path $server) -and -not $RebuildYue2) {
        Ok (T 'audiocpp_server уже собран' 'audiocpp_server is already built')
        # the string only the model's own code has: the same check as in backend\app\speech.py
        if (-not (Select-String -LiteralPath $server -Pattern 'supertonic.weight_type' -SimpleMatch -Quiet)) {
            Note (T 'В этой сборке нет речи (Supertonic 3), остальное работает. Чтобы добавить: закройте Remiqora и запустите .\setup_models.ps1 -RebuildYue2' 'This build has no speech (Supertonic 3), the rest works. To add it: close Remiqora and run .\setup_models.ps1 -RebuildYue2')
        }
    } elseif ($haveCmake -and $haveNvcc) {
        Note (T 'Собираю audiocpp_server (CUDA, yue2 + sheetsage2 + muscriptor + supertonic). Нужны Visual Studio Build Tools (C++);' 'Building audiocpp_server (CUDA, yue2 + sheetsage2 + muscriptor + supertonic). This needs Visual Studio Build Tools (C++);')
        Note (T 'если сборка не пойдёт, откройте «Developer PowerShell for VS» и запустите скрипт оттуда.' 'if the build fails, open "Developer PowerShell for VS" and run this script from there.')
        Push-Location $audioCppDir
        try {
            powershell.exe -NoProfile -ExecutionPolicy Bypass -File '.\scripts\build_windows.ps1' -Preset windows-cuda-release -ModelSet custom -Models 'yue2,sheetsage2,muscriptor,supertonic' -NativeModelManager -Target audiocpp_server
            if ($LASTEXITCODE -ne 0) { throw (T 'Сборка audiocpp_server не удалась (вывод выше).' 'The audiocpp_server build failed (output above).') }
        } finally { Pop-Location }
        Ok (T 'audiocpp_server собран' 'audiocpp_server is built')
    } else {
        Warn (T 'Сборка пропущена: не хватает инструментов выше. Поставьте их и запустите скрипт ещё раз.' 'Build skipped: tools above are missing. Install them and run this script again.')
    }
}

Step (T 'Модели YuE2, SheetSage2, MuScriptor (~10 ГБ)' 'YuE2, SheetSage2, MuScriptor models (~10 GB)')
if ($SkipWeights) {
    Note (T 'Пропущено (-SkipWeights).' 'Skipped (-SkipWeights).')
} elseif (Need 'python' $prereqHint) {
    Push-Location $audioCppDir
    try {
        foreach ($pkg in 'yue2_main_q8_0', 'yue2_main_q4_0', 'yue2_vae_f16', 'sheetsage2_orig', 'muscriptor_small_f32') {
            Note $pkg
            # the engine's model manager with a download that is resumed, and checked when it comes from a mirror
            Invoke-Native python @('-I', $fetcher, 'yue2', $pkg)
        }
    } finally { Pop-Location }
    Ok (T 'Модели на месте' 'The models are in place')
}

# ---------------------------------------------------------------- Demucs
Step (T 'Demucs — разделение на стемы' 'Demucs — stem separation')
# A small uv project with the demucs package. torch is routed at PyTorch's cu128 index (plain PyPI has a CPU-only
# wheel on Windows) and requires-python is pinned to ACE-Step's range (newer Pythons fall back to the CPU wheel).
# numpy is listed because demucs imports it without declaring it.
$demucsDir = Join-Path $externalDir 'Demucs'
New-Item -ItemType Directory -Path $demucsDir -Force | Out-Null
$demucsProjectFile = Join-Path $demucsDir 'pyproject.toml'
if (-not (Test-Path $demucsProjectFile)) {
    @'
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

[[tool.uv.index]]
name = "pytorch-cu128"
url = "https://download.pytorch.org/whl/cu128"
explicit = true

[tool.uv.sources]
torch = { index = "pytorch-cu128" }
'@ | Set-Content -Encoding utf8 $demucsProjectFile
}
if ($haveUv) { Sync-Project $demucsDir 'Demucs' }

# ---------------------------------------------------------------- Stable Audio 3
Step 'Stable Audio 3'
# Our own server around Stability's stable-audio-3 package, tracked in the repository. medium, small-music and
# small-sfx are gated: accept the licence on huggingface.co and save a token (in the app, or with
# "external\sa3-server\.venv\Scripts\hf.exe auth login"). The -base checkpoints are open.
$stableAudioDir = Join-Path $externalDir 'sa3-server'
if (-not (Test-Path (Join-Path $stableAudioDir 'pyproject.toml'))) {
    Warn (T 'В этой копии нет external/sa3-server: Stable Audio 3 пропущен.' 'external/sa3-server is missing from this checkout: Stable Audio 3 skipped.')
} elseif ($SkipStableAudio) {
    Note (T 'Пропущено (-SkipStableAudio).' 'Skipped (-SkipStableAudio).')
} elseif ($haveUv) {
    Sync-Project $stableAudioDir 'Stable Audio 3'
    $sa3Python = Join-Path $stableAudioDir '.venv\Scripts\python.exe'
    foreach ($model in ($StableAudioModels | ForEach-Object { $_ -split ',' } | Where-Object { $_ })) {
        Note ((T 'Скачиваю ' 'Downloading ') + $model.Trim())
        & $sa3Python -m sa3_server.download $model.Trim()
        if ($LASTEXITCODE -ne 0) { Warn (T "Не скачалось: $model. Его можно скачать позже на странице Stable Audio 3." "Not downloaded: $model. Download it later on the Stable Audio 3 page.") }
    }
    if (-not $StableAudioModels) { Note (T 'Веса скачиваются в приложении, на странице Stable Audio 3.' 'The weights are downloaded in the app, on the Stable Audio 3 page.') }
}

# ---------------------------------------------------------------- the prompt assistant
Step (T 'Помощник промтов' 'The prompt assistant')
$assistantDir = Join-Path $externalDir 'prompt-assistant'
if (-not (Test-Path (Join-Path $assistantDir 'pyproject.toml'))) {
    Warn (T 'В этой копии нет external/prompt-assistant: помощник пропущен.' 'external/prompt-assistant is missing from this checkout: the assistant skipped.')
} elseif ($SkipPromptAssistant) {
    Note (T 'Пропущено (-SkipPromptAssistant).' 'Skipped (-SkipPromptAssistant).')
} elseif ($haveUv) {
    Sync-Project $assistantDir (T 'помощника' 'the assistant')
    if ($PromptAssistantModel) {
        Invoke-Native (Join-Path $assistantDir '.venv\Scripts\python.exe') @('-m', 'prompt_assistant.download', $PromptAssistantModel)
    } else {
        Note (T 'Его модель скачивается в приложении, на странице «Модели».' 'Its model is downloaded in the app, on the Models page.')
    }
}

# ---------------------------------------------------------------- the ACE-Step base model
Step (T 'Base-модель ACE-Step для ИИ-аранжировщика (~4,8 ГБ)' 'The ACE-Step base model for the AI arranger (~4.8 GB)')
$baseFolder = Join-Path $aceDir 'checkpoints\acestep-v15-base'
$basePartial = @(Get-ChildItem -LiteralPath (Join-Path $baseFolder '.cache\huggingface\download') -Filter '*.incomplete' -ErrorAction SilentlyContinue)
$baseReady = (Test-Path (Join-Path $baseFolder 'model.safetensors')) -and $basePartial.Count -eq 0
if ($baseReady) {
    Ok (T 'Уже скачана' 'Already downloaded')
} elseif (-not $haveUv -or $SkipWeights) {
    Note (T 'Пропущено.' 'Skipped.')
} else {
    $want = $AceBase
    if (-not $want) {
        $answer = Ask (T 'Скачать сейчас? Без неё не работает «Добавить партию» (y/N)' 'Download it now? "Add a part" needs it (y/N)') 'N'
        $want = ($null -ne $answer) -and ($answer -match '^[yYдД]')
    }
    if ($want) {
        # --with hf_xet: the models are on Xet storage, plain HTTP was ~80 times slower; --force resumes a half download
        Push-Location $aceDir
        try { Invoke-Native uv @('run', '--with', 'hf_xet', 'acestep-download', '--force', '--model', 'acestep-v15-base') } finally { Pop-Location }
        Ok (T 'Скачана' 'Downloaded')
    } else {
        Note (T 'Позже: запустите setup_models.bat -AceBase, или скачайте её из приложения.' 'Later: run setup_models.bat -AceBase, or download it from the app.')
    }
}

# ---------------------------------------------------------------- album covers
# stable-diffusion.cpp's prebuilt sd-server (CUDA 12 build + its runtime DLLs, unpacked into one bin\ folder) and the
# Z-Image Turbo weights, in the layout the backend reads (SDCPP_DIR\bin, SDCPP_DIR\models). The same release and files
# as backend/app/engine_parts.py (SDCPP_RELEASE, _SDCPP_ZIPS, COVER_FILES) and desktop/manifest.json ("cover"): bump
# them together.
$sdcppRelease = 'master-1106-532d2c1'
$sdcppZips = @(
    @{ Name = 'sd-master-532d2c1-bin-win-cuda12-x64.zip'; Bytes = 412365497; Sha256 = 'b087219145a382cc1b1e826318289e1f672b9bb6965977734ef0deb85fe2d03a' },
    @{ Name = 'cudart-sd-bin-win-cu12-x64.zip'; Bytes = 563452046; Sha256 = 'fe20366827d357c00797eebb58244dddab7fd9a348d70090c3871004c320f38d' }
)
$coverWeights = @(
    @{ Name = 'z_image_turbo-Q8_0.gguf'; Bytes = 6577440704; Sha256 = 'df1c5baa86d1398c979495a6072dbcee79444fdb884a2445582ba0769c44e9a1'
       Url = 'https://huggingface.co/leejet/Z-Image-Turbo-GGUF/resolve/main/z_image_turbo-Q8_0.gguf' },
    @{ Name = 'Qwen3-4B-Instruct-2507-Q4_K_M.gguf'; Bytes = 2497281120; Sha256 = '3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597'
       Url = 'https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf' },
    @{ Name = 'ae.safetensors'; Bytes = 335304388; Sha256 = 'afc8e28272cd15db3919bacdb6918ce9c1ed22e96cb12c4d5ed0fba823529e38'
       Url = 'https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors' }
)

# A Python that runs: `python` can also be the Microsoft Store's placeholder.
function Test-Python {
    if (-not (Get-Command python -ErrorAction SilentlyContinue)) { return $false }
    try { $null = & python -I -c 'import sys; sys.exit(sys.version_info < (3, 9))'; return ($LASTEXITCODE -eq 0) } catch { return $false }
}

# Like the app's Models page (backend\app\fetcher.py); without Python curl.exe (part of Windows): retries, and -C -
# resumes a half-downloaded file. Then the sha256; a file that does not match is removed. Returns $true when the file is in place.
function Get-PinnedFile([string]$Url, [string]$Path, [long]$Bytes, [string]$Sha256) {
    $have = Get-Item -LiteralPath $Path -ErrorAction SilentlyContinue
    $code = 0
    if (-not $have -or $have.Length -ne $Bytes) {
        Note ((T 'Скачиваю ' 'Downloading ') + (Split-Path -Leaf $Path) + ' (' + (Gb $Bytes) + ')')
        if (Test-Python) {
            # what an earlier run of this script left half way
            if ($have -and $have.Length -lt $Bytes -and -not (Test-Path -LiteralPath "$Path.part")) { Move-Item -LiteralPath $Path -Destination "$Path.part" }
            # Out-Host: its lines must not become part of what this function returns
            & python -I $fetcher file --url $Url --out $Path --bytes $Bytes --sha256 $Sha256 | Out-Host
        } else {
            & curl.exe --location --fail --retry 3 --retry-delay 5 --continue-at - --output $Path $Url
        }
        $code = $LASTEXITCODE
    }
    if ($code -ne 0) {
        Warn ((T "Не скачалось (код $code): " "Not downloaded (code $code): ") + (Split-Path -Leaf $Path))
        return $false
    }
    $actual = (Get-FileHash -Algorithm SHA256 -LiteralPath $Path).Hash.ToLowerInvariant()
    if ($actual -ne $Sha256) {
        Remove-Item -LiteralPath $Path -Force
        Warn ((T 'Не совпала контрольная сумма sha256, файл удалён: ' 'The sha256 does not match, the file was removed: ') + (Split-Path -Leaf $Path))
        return $false
    }
    return $true
}

# Returns $true when sd-server and all three weight files are in place. Files already there with the right size are
# kept as they are (a dev box may point external\sdcpp at a shared folder).
function Install-Covers([string]$SdcppDir) {
    $binDir = Join-Path $SdcppDir 'bin'
    $dlDir = Join-Path $SdcppDir 'dl'
    $modelsDir = Join-Path $SdcppDir 'models'
    $done = $true
    if (Test-Path -LiteralPath (Join-Path $binDir 'sd-server.exe')) {
        Ok (T 'sd-server уже на месте' 'sd-server is already in place')
    } else {
        New-Item -ItemType Directory -Path $binDir, $dlDir -Force | Out-Null
        foreach ($zip in $sdcppZips) {
            $zipPath = Join-Path $dlDir $zip.Name
            if (-not (Get-PinnedFile ("https://github.com/leejet/stable-diffusion.cpp/releases/download/$sdcppRelease/" + $zip.Name) $zipPath $zip.Bytes $zip.Sha256)) { $done = $false; break }
        }
        # unpacked only once both zips are here, the runtime DLLs first: sd-server.exe (what the next run checks for)
        # appears last
        if ($done) {
            foreach ($zip in @($sdcppZips[1], $sdcppZips[0])) {
                $zipPath = Join-Path $dlDir $zip.Name
                Note ((T 'Распаковываю ' 'Unpacking ') + $zip.Name)
                Expand-Archive -LiteralPath $zipPath -DestinationPath $binDir -Force
                Remove-Item -LiteralPath $zipPath -Force
            }
        }
        if ($done -and (Test-Path -LiteralPath (Join-Path $binDir 'sd-server.exe'))) { Ok (T "sd-server установлен ($sdcppRelease)" "sd-server is installed ($sdcppRelease)") } else { $done = $false }
    }
    New-Item -ItemType Directory -Path $modelsDir -Force | Out-Null
    foreach ($weight in $coverWeights) {
        $path = Join-Path $modelsDir $weight.Name
        $item = Get-Item -LiteralPath $path -ErrorAction SilentlyContinue
        if ($item -and $item.Length -eq $weight.Bytes) { Ok ((T 'Уже на месте: ' 'Already in place: ') + $weight.Name); continue }
        if (Get-PinnedFile $weight.Url $path $weight.Bytes $weight.Sha256) { Ok $weight.Name } else { $done = $false }
    }
    return $done
}

Step (T 'Обложки альбомов: stable-diffusion.cpp + Z-Image Turbo (~10,4 ГБ)' 'Album covers: stable-diffusion.cpp + Z-Image Turbo (~10.4 GB)')
if ($SkipCovers) {
    Note (T 'Пропущено (-SkipCovers). Их можно поставить позже на странице «Модели».' 'Skipped (-SkipCovers). Install them later on the Models page.')
} else {
    $sdcppDir = Join-Path $externalDir 'sdcpp'
    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    # a failure here does not stop the rest of the install: the Models page fetches what is missing
    $coversOk = $false
    try { $coversOk = Install-Covers $sdcppDir } catch { Warn $_.Exception.Message }
    $ErrorActionPreference = $prev
    if ($coversOk) { Ok (T 'Обложки готовы' 'Covers are ready') } else {
        Warn (T 'Обложки поставлены не полностью: запустите скрипт ещё раз (загрузки продолжатся) или докачайте на странице «Модели».' 'Covers are not fully installed: run the script again (downloads continue) or finish them on the Models page.')
    }
}

# ---------------------------------------------------------------- ACE Music V1 Flash
# The layout the backend reads under ACE_MUSIC_DIR (external\acemusic by default, backend/app/config.py): bin\ with the
# prebuilt acemusic.exe service, src\ with the source at the release commit, external\patches\ace-music.patch applied,
# and its uv environment (src\.venv), models\ with the weights from Hugging Face at a pinned revision. The same release,
# files, sha256 and revision as desktop/manifest.json ("aceMusic") and backend/app/engine_parts.py (ACE_MUSIC_REVISION):
# bump them together (desktop/test/scripts.test.js checks that they match).
$amTag = 'v0.4.3'
$amCommit = 'd97b8501184b23875ed4c2020cc124cb450aef24'
$amSource = @{ Name = "ACE-Music-V1-Flash-$amCommit.tar.gz"; Bytes = 20903752; Sha256 = '1ec19a48b397b60cb7c3ae79042dbd30513aec205089592c4a88442e2694fd3d'
               Url = "https://github.com/ACE-Music/ACE-Music-V1-Flash/archive/$amCommit.tar.gz" }
$amZip = @{ Name = 'acemusic-windows-amd64.zip'; Bytes = 8508892; Sha256 = '3b2547638c6df93ab6d3fc51ce461adc59547f9fdfd3b10097b5ebdd902eb898'
            Url = "https://github.com/ACE-Music/ACE-Music-V1-Flash/releases/download/$amTag/acemusic-windows-amd64.zip" }
# audiocpp\: the audio.cpp release ACE Music runs its tools in (vocal split, words, voice change), its CUDA libraries and
# Silero VAD (desktop/manifest.json "aceMusic.audiocpp"); apart from the YuE2 engine, which is built at another version
$amCppTag = 'v0.9.9'
$amCppCommit = '488cdc6f4b2e16ce01f000c5d93e717e70c0ff76'
$amCppFiles = @(
    @{ Name = "audio-$amCppTag-bin-windows-x64-cuda13.3.zip"; Bytes = 289479192; Sha256 = 'fa125a53e4218e71927d7aaa2e879e0c619fa911a4f56adf2c680632992cd3f0' }
    @{ Name = "audio-$amCppTag-cudart-windows-x64-cuda13.3.zip"; Bytes = 575457454; Sha256 = 'a93baa4b3807e32eac5aa7024fbaff2a7a4091d1b65cfac15b84e91382375c89' }
)
$amVad = @{ Name = 'silero_vad_16k.safetensors'; Bytes = 1239740; Sha256 = 'd7fb67a5b4de0414a0178270ee81439b9e3067c883c304aa758c247d50ffd79d'
            Url = "https://raw.githubusercontent.com/0xShug0/audio.cpp/$amCppCommit/assets/framework/models/silero_vad/silero_vad_16k.safetensors" }
$amRepo = 'ACE-Music/ACE-Music-V1-Flash'
$amRevision = '24af681c6be59f85cca8213a898de2e0b854ea04'
# config.json, dit\ and decoder\, then each language model: its folder and size
$amCommonBytes = 6623209241
$amEnvBytes = 4400000000
$amLmInfo = [ordered]@{ int4 = @{ Folder = 'lm-int4'; Bytes = 1979654567 }; bf16 = @{ Folder = 'lm'; Bytes = 3931408909 }; fp8 = @{ Folder = 'lm-fp8'; Bytes = 2561005174 } }
# a uv sync failure that is the connection or the disk, not "vLLM cannot be installed here" (desktop/src/bootstrap/components.js)
$amNetworkOrDisk = '(?i)network timeout|timed out|error sending request|request failed after \d+ retries|connection (reset|refused|closed|aborted)|tcp connect error|dns error|failed to lookup address|could not resolve host|name resolution|network is unreachable|no route to host|error decoding response body|no space left on device|not enough space on the disk|os error (28|112)\b'

# A model folder is whole: config.json and a .safetensors file, and no unfinished download of it left by
# "hf download --local-dir" (models\.cache\huggingface\download\<folder>\*.incomplete); the backend checks the same.
function Test-AceMusicFolder([string]$Models, [string]$Folder) {
    $dir = Join-Path $Models $Folder
    if (-not (Test-Path -LiteralPath (Join-Path $dir 'config.json'))) { return $false }
    if (-not (Get-ChildItem -LiteralPath $dir -Filter '*.safetensors' -File -ErrorAction SilentlyContinue)) { return $false }
    $partial = Join-Path $Models ".cache\huggingface\download\$Folder"
    return -not (Get-ChildItem -LiteralPath $partial -Recurse -Filter '*.incomplete' -File -ErrorAction SilentlyContinue)
}

# The marker of the patched source: a hash of the pinned commit and the patch (the same value the desktop app writes)
function Get-AceMusicPatchHash([string]$PatchFile) {
    $bytes = [Text.Encoding]::UTF8.GetBytes("$amCommit`n") + [IO.File]::ReadAllBytes($PatchFile)
    $sha1 = [Security.Cryptography.SHA1]::Create()
    try { (-join ($sha1.ComputeHash($bytes) | ForEach-Object { $_.ToString('x2') })).Substring(0, 12) } finally { $sha1.Dispose() }
}

# Moves into $To everything of $From that $To does not have, folder by folder (the environment, the markers): a source
# unpacked again for a changed patch keeps them, so nothing is downloaded twice
function Move-Missing([string]$From, [string]$To) {
    if (-not (Test-Path -LiteralPath $From)) { return }
    foreach ($entry in Get-ChildItem -LiteralPath $From -Force) {
        $target = Join-Path $To $entry.Name
        if (-not (Test-Path -LiteralPath $target)) { Move-Item -LiteralPath $entry.FullName -Destination $target }
        elseif ($entry.PSIsContainer) { Move-Missing $entry.FullName $target }
    }
}

# uv with its output shown and kept, so a failure can be told apart (connection or disk, or vLLM itself)
function Invoke-UvLogged([string[]]$UvArgs) {
    $lines = New-Object System.Collections.Generic.List[string]
    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        & uv @UvArgs 2>&1 | ForEach-Object { $line = "$_"; $lines.Add($line); Write-Host ('    ' + $line) }
        $code = $LASTEXITCODE
    } finally { $ErrorActionPreference = $prev }
    return @{ Code = $code; Text = ($lines -join "`n") }
}

# Installs or completes ACE Music in $Dir. $Picked: the language models asked for (empty: the ones on disk, or INT4).
# Returns $true when it can run. Throws on a failure the next run can get past (a lost connection, a full disk).
function Install-AceMusic([string]$Dir, [string[]]$Picked) {
    $binDir = Join-Path $Dir 'bin'
    $dlDir = Join-Path $Dir 'dl'
    $src = Join-Path $Dir 'src'
    $models = Join-Path $Dir 'models'
    $exe = Join-Path $binDir 'acemusic.exe'
    $tagFile = Join-Path $binDir '.remiqora-tag'
    $patchFile = Join-Path $patchesDir 'ace-music.patch'
    $marker = Join-Path $src '.remiqora-patched'
    $extrasFile = Join-Path $src '.remiqora-extras'
    $noVllmFile = Join-Path $src '.remiqora-no-vllm'
    $venvPython = Join-Path $src '.venv\Scripts\python.exe'
    $vllmInit = Join-Path $src '.venv\Lib\site-packages\vllm\__init__.py'
    $hf = Join-Path $src '.venv\Scripts\hf.exe'
    $tar = Join-Path $env:SystemRoot 'System32\tar.exe'   # bsdtar, reads zip too; Git's GNU tar on PATH does not
    $version = Get-AppVersion
    # here every failure stops the step: a move that did not happen must not be followed by the removal of its folder
    $ErrorActionPreference = 'Stop'

    # the language models: the ones asked for, else the ones on disk, else INT4
    $lms = @($Picked)
    if (-not $lms.Count) { $lms = @($amLmInfo.Keys | Where-Object { Test-AceMusicFolder $models $amLmInfo[$_].Folder }) }
    if (-not $lms.Count) { $lms = @('int4') }
    $wantVllm = [bool]($lms | Where-Object { $_ -ne 'bf16' })

    $binTagOk = (Test-Path -LiteralPath $exe) -and (Test-Path -LiteralPath $tagFile) -and ([IO.File]::ReadAllText($tagFile).Trim() -eq $amTag)
    $wanted = Get-AceMusicPatchHash $patchFile
    $patched = (Test-Path -LiteralPath $marker) -and ([IO.File]::ReadAllText($marker).Trim() -eq $wanted)

    # free space for what is still missing, plus a third for unpacking and caches (as the desktop app asks)
    $missing = 0
    if (-not $binTagOk) { $missing += $amZip.Bytes }
    $cppDir = Join-Path $Dir 'audiocpp'
    $cppTagFile = Join-Path $cppDir '.remiqora-tag'
    $cppOk = (Test-Path -LiteralPath (Join-Path $cppDir 'audiocpp_server.exe')) -and (Test-Path -LiteralPath $cppTagFile) -and ([IO.File]::ReadAllText($cppTagFile).Trim() -eq $amCppTag)
    if (-not $cppOk) { $missing += ($amCppFiles[0].Bytes + $amCppFiles[1].Bytes + $amVad.Bytes) }
    if (-not $patched) { $missing += $amSource.Bytes }
    if (-not (Test-Path -LiteralPath $venvPython)) { $missing += $amEnvBytes }
    if (-not $SkipWeights) {
        if (-not ((Test-Path -LiteralPath (Join-Path $models 'config.json')) -and (Test-AceMusicFolder $models 'dit') -and (Test-AceMusicFolder $models 'decoder'))) { $missing += $amCommonBytes }
        foreach ($lm in $lms) { if (-not (Test-AceMusicFolder $models $amLmInfo[$lm].Folder)) { $missing += $amLmInfo[$lm].Bytes } }
    }
    $free = Get-FreeBytes $externalDir
    if ($missing -gt 0 -and $free -ge 0 -and $free -lt [long]($missing * 1.3)) {
        Warn ((T 'Не хватает места: нужно около ' 'Not enough free space: about ') + (Gb ($missing * 1.3)) + (T ', свободно ' ' is needed, ') + (Gb $free) + (T '.' ' is free.'))
        return $false
    }

    # -- the service binary
    if ($binTagOk) {
        Ok (T 'Сервис acemusic.exe на месте' 'The acemusic.exe service is in place')
    } else {
        New-Item -ItemType Directory -Path $binDir, $dlDir -Force | Out-Null
        $zipPath = Join-Path $dlDir $amZip.Name
        if (-not (Get-PinnedFile $amZip.Url $zipPath $amZip.Bytes $amZip.Sha256)) { throw (T 'Не скачался сервис ACE Music.' 'The ACE Music service did not download.') }
        $unpacked = Join-Path $dlDir 'bin-extract'
        if (Test-Path -LiteralPath $unpacked) { Remove-Item -LiteralPath $unpacked -Recurse -Force }
        New-Item -ItemType Directory -Path $unpacked -Force | Out-Null
        Invoke-Native $tar @('-xf', $zipPath, '-C', $unpacked)
        $found = Get-ChildItem -LiteralPath $unpacked -Recurse -Filter 'acemusic.exe' -File | Select-Object -First 1
        if (-not $found) { throw (T "В $($amZip.Name) нет acemusic.exe." "$($amZip.Name) has no acemusic.exe.") }
        Copy-Item -LiteralPath $found.FullName -Destination $exe -Force
        [IO.File]::WriteAllText($tagFile, $amTag)
        Remove-Item -LiteralPath $unpacked -Recurse -Force
        Remove-Item -LiteralPath $zipPath -Force
        Ok (T "Сервис acemusic.exe установлен ($amTag)" "The acemusic.exe service is installed ($amTag)")
    }

    # -- the audio.cpp its tools run in, put together beside its place and moved there whole
    if ($cppOk) {
        Ok (T 'audio.cpp для ACE Music на месте' "ACE Music's audio.cpp is in place")
    } else {
        New-Item -ItemType Directory -Path $dlDir -Force | Out-Null
        $cppTmp = "$cppDir.tmp"
        if (Test-Path -LiteralPath $cppTmp) { Remove-Item -LiteralPath $cppTmp -Recurse -Force }
        New-Item -ItemType Directory -Path (Join-Path $cppTmp 'silero_vad') -Force | Out-Null
        foreach ($file in $amCppFiles) {
            $zipPath = Join-Path $dlDir $file.Name
            if (-not (Get-PinnedFile "https://github.com/0xShug0/audio.cpp/releases/download/$amCppTag/$($file.Name)" $zipPath $file.Bytes $file.Sha256)) { throw (T 'Не скачался audio.cpp для ACE Music.' "ACE Music's audio.cpp did not download.") }
            Invoke-Native $tar @('-xf', $zipPath, '-C', $cppTmp)
        }
        $vadPath = Join-Path $dlDir $amVad.Name
        if (-not (Get-PinnedFile $amVad.Url $vadPath $amVad.Bytes $amVad.Sha256)) { throw (T 'Не скачалась модель Silero VAD.' 'Silero VAD did not download.') }
        Copy-Item -LiteralPath $vadPath -Destination (Join-Path $cppTmp 'silero_vad') -Force
        Remove-Item -LiteralPath (Join-Path $cppTmp 'tools') -Recurse -Force
        # tells the backend the device (backend/app/features.py)
        [IO.File]::WriteAllText((Join-Path $cppTmp 'build.json'), (@{ revision = $amCppCommit; backend = 'cuda' } | ConvertTo-Json -Compress))
        [IO.File]::WriteAllText((Join-Path $cppTmp '.remiqora-tag'), $amCppTag)
        if (Test-Path -LiteralPath $cppDir) { Remove-Item -LiteralPath $cppDir -Recurse -Force }
        Move-Item -LiteralPath $cppTmp -Destination $cppDir
        foreach ($file in @($amCppFiles) + $amVad) { Remove-Item -LiteralPath (Join-Path $dlDir $file.Name) -Force }
        Ok (T "audio.cpp для ACE Music установлен ($amCppTag)" "ACE Music's audio.cpp is installed ($amCppTag)")
    }

    # -- the source at the pinned commit, patched. A changed patch (or commit) unpacks it again; the environment stays.
    $sourceChanged = $false
    if ($patched) {
        Ok (T 'Исходники на месте, патч применён' 'The source is in place, the patch applied')
    } else {
        if (-not (Get-Command git -ErrorAction SilentlyContinue)) { throw ((T 'Для патча нужен git. ' 'The patch needs git. ') + $prereqHint) }
        if (Test-Path -LiteralPath $marker) { Note (T 'Вышла новая версия патча: накладываю заново (окружение и модели остаются).' 'A newer patch: applying it again (the environment and the models stay).') }
        New-Item -ItemType Directory -Path $dlDir -Force | Out-Null
        $archive = Join-Path $dlDir $amSource.Name
        if (-not (Get-PinnedFile $amSource.Url $archive $amSource.Bytes $amSource.Sha256)) { throw (T 'Не скачались исходники ACE Music.' 'The ACE Music source did not download.') }
        $tmp = "$src.tmp"
        # a re-patch that was cut short may have left the environment and its records in the temporary folder: they go
        # back first (not the source files, which are unpacked again)
        if (Test-Path -LiteralPath $tmp) {
            New-Item -ItemType Directory -Path $src -Force | Out-Null
            foreach ($name in '.venv', '.remiqora-extras', '.remiqora-no-vllm') {
                $from = Join-Path $tmp $name
                if ((Test-Path -LiteralPath $from) -and -not (Test-Path -LiteralPath (Join-Path $src $name))) { Move-Item -LiteralPath $from -Destination (Join-Path $src $name) }
            }
            Remove-Item -LiteralPath $tmp -Recurse -Force
        }
        New-Item -ItemType Directory -Path $tmp -Force | Out-Null
        Invoke-Native $tar @('-xf', $archive, '-C', $tmp, '--strip-components=1')
        Note ((T 'Накладываю ' 'Applying ') + (Split-Path -Leaf $patchFile))
        # external\ sits inside Remiqora's own git checkout: without the ceiling, git apply would take the patch's paths
        # as that repository's and skip them all with exit code 0. The reverse check proves the patch is in.
        $env:GIT_CEILING_DIRECTORIES = $Dir
        try {
            Invoke-Native git @('-C', $tmp, 'apply', '--whitespace=nowarn', $patchFile)
            Invoke-Native git @('-C', $tmp, 'apply', '--check', '--reverse', $patchFile)
        } finally { Remove-Item Env:\GIT_CEILING_DIRECTORIES -ErrorAction SilentlyContinue }
        if (Test-Path -LiteralPath $marker) { Remove-Item -LiteralPath $marker -Force }
        Move-Missing $src $tmp
        [IO.File]::WriteAllText((Join-Path $tmp '.remiqora-patched'), $wanted)
        if (Test-Path -LiteralPath $src) { Remove-Item -LiteralPath $src -Recurse -Force }
        Rename-Item -LiteralPath $tmp -NewName (Split-Path -Leaf $src)
        Remove-Item -LiteralPath $archive -Force
        $sourceChanged = $true
        Ok (T "Исходники $amTag готовы" "The $amTag source is ready")
    }

    # -- the environment: uv sync --frozen against upstream's uv.lock on a uv-managed Python 3.13 (vLLM's community
    # wheel for Windows is built for it), with vLLM unless BF16 is the only language model. If vLLM cannot be installed
    # (not the connection, not the disk), the environment is made without it and BF16 comes instead; a marker with the
    # commit and Remiqora's version says so, and the next Remiqora version tries vLLM again (the desktop app does the same).
    # the extras of the last sync that finished (the record is removed while a sync runs: one cut short syncs again)
    $recorded = if (Test-Path -LiteralPath $extrasFile) { @(([IO.File]::ReadAllText($extrasFile).Trim()) -split '\+') } else { @() }
    $extras = @('pytorch')
    if ($wantVllm -or $recorded -contains 'vllm') { $extras += 'vllm' }
    $retryVllm = (Test-Path -LiteralPath $noVllmFile) -and ([IO.File]::ReadAllText($noVllmFile).Trim() -ne "$amCommit`n$version".Trim())
    # trying vLLM again on an environment that already runs without it (Python there, the BF16 model whole): that
    # environment is kept if the try runs into the connection or the disk
    $keepOnFailure = (Test-Path -LiteralPath $noVllmFile) -and (Test-Path -LiteralPath $venvPython) -and -not (Test-Path -LiteralPath $vllmInit) -and (Test-AceMusicFolder $models $amLmInfo.bf16.Folder)
    $needSync = $sourceChanged -or -not (Test-Path -LiteralPath $venvPython) -or [bool]($extras | Where-Object { $recorded -notcontains $_ }) -or $retryVllm
    if (-not $needSync) {
        Ok (T 'Окружение на месте' 'The environment is in place')
    } else {
        Note (T 'Окружение Python для ACE Music: uv sync (PyTorch для CUDA и vLLM, ~4,4 ГБ, может занять время)' 'The Python environment for ACE Music: uv sync (PyTorch for CUDA and vLLM, ~4.4 GB, this can take a while)')
        if (Test-Path -LiteralPath $extrasFile) { Remove-Item -LiteralPath $extrasFile -Force }
        $prevPref = $env:UV_PYTHON_PREFERENCE
        # only-managed: the environment never binds to a system Python that may later be removed or upgraded
        $env:UV_PYTHON_PREFERENCE = 'only-managed'
        Push-Location $src
        try {
            $run = Invoke-UvLogged (@('sync', '--frozen', '--python', '3.13') + ($extras | ForEach-Object { '--extra', $_ }))
            if ($run.Code -eq 0) {
                if (Test-Path -LiteralPath $noVllmFile) { Remove-Item -LiteralPath $noVllmFile -Force }
            } elseif ($extras -contains 'vllm' -and $run.Text -notmatch $amNetworkOrDisk) {
                Warn (T 'vLLM не установился: делаю окружение без него, языковая модель будет работать через Transformers (BF16), в 3–4 раза медленнее.' 'vLLM could not be installed: making the environment without it; the language model will run in Transformers (BF16), 3 to 4 times slower.')
                Invoke-Native uv @('sync', '--frozen', '--python', '3.13', '--extra', 'pytorch')
                [IO.File]::WriteAllText($noVllmFile, "$amCommit`n$version`n")
            } elseif ($extras -contains 'vllm' -and $keepOnFailure) {
                Warn (T 'vLLM сейчас не установить (соединение или место на диске): оставляю окружение без него.' 'vLLM cannot be installed now (the connection or the disk): keeping the environment without it.')
                # uv puts back from its cache, offline, whatever the failed sync changed
                Invoke-Native uv @('sync', '--frozen', '--python', '3.13', '--extra', 'pytorch', '--offline')
                [IO.File]::WriteAllText($noVllmFile, "$amCommit`n$version`n")
            } else {
                throw (T "uv sync для ACE Music завершился с кодом $($run.Code) (вывод выше)." "uv sync for ACE Music exited with code $($run.Code) (output above).")
            }
        } finally {
            Pop-Location
            if ($null -eq $prevPref) { Remove-Item Env:\UV_PYTHON_PREFERENCE -ErrorAction SilentlyContinue } else { $env:UV_PYTHON_PREFERENCE = $prevPref }
        }
        [IO.File]::WriteAllText($extrasFile, ($extras -join '+'))
        Ok (T 'Окружение готово' 'The environment is ready')
    }
    $hasVllm = Test-Path -LiteralPath $vllmInit

    # -- the weights, by the environment's own Hugging Face CLI (hf_xet comes with it) at the pinned revision. Without
    # vLLM only Transformers runs the language model, and it needs BF16: it comes instead of the vLLM-only ones.
    if (-not $hasVllm) { $lms = @('bf16') }
    $folders = @('dit', 'decoder') + @($lms | ForEach-Object { $amLmInfo[$_].Folder })
    $complete = (Test-Path -LiteralPath (Join-Path $models 'config.json')) -and -not ($folders | Where-Object { -not (Test-AceMusicFolder $models $_) })
    if ($complete) {
        Ok ((T 'Модели на месте: ' 'The models are in place: ') + ($folders -join ', '))
    } elseif ($SkipWeights) {
        Note (T 'Модели пропущены (-SkipWeights): их можно скачать на странице «Модели».' 'Models skipped (-SkipWeights): download them on the Models page.')
        return $false
    } else {
        Note ((T 'Скачиваю модели (' 'Downloading the models (') + ($folders -join ', ') + ') ' + (T 'с Hugging Face' 'from Hugging Face'))
        New-Item -ItemType Directory -Path $models -Force | Out-Null
        $include = @('--include', 'config.json') + ($folders | ForEach-Object { '--include', "$_/*" })
        $prevTelemetry = $env:HF_HUB_DISABLE_TELEMETRY
        $env:HF_HUB_DISABLE_TELEMETRY = '1'
        # a download cut short is picked up where it stopped on the next run
        try {
            $checked = @('-I', $fetcher, 'ace-music', '--out', $models, 'config.json') + $folders
            if ($env:REMIQORA_DOWNLOAD_SOURCE -eq 'mirror' -and (Test-Python)) {
                Invoke-Native python $checked
            } else {
                try { Invoke-Native $hf (@('download', $amRepo, '--revision', $amRevision, '--local-dir', $models) + $include) }
                catch {
                    # Hugging Face cannot be reached: file by file, each checked, so from a mirror too
                    if ($env:REMIQORA_DOWNLOAD_SOURCE -eq 'official' -or -not (Test-Python)) { throw }
                    Invoke-Native python $checked
                }
            }
        }
        finally { if ($null -eq $prevTelemetry) { Remove-Item Env:\HF_HUB_DISABLE_TELEMETRY -ErrorAction SilentlyContinue } else { $env:HF_HUB_DISABLE_TELEMETRY = $prevTelemetry } }
        $left = @($folders | Where-Object { -not (Test-AceMusicFolder $models $_) })
        if ($left.Count) { throw ((T 'Модели скачались не полностью: ' 'The models did not download completely: ') + ($left -join ', ')) }
        Ok (T 'Модели скачаны' 'The models are downloaded')
    }
    if (-not $hasVllm) { Note (T 'Без vLLM: языковая модель работает через Transformers (BF16), в 3–4 раза медленнее.' 'Without vLLM: the language model runs in Transformers (BF16), 3 to 4 times slower.') }
    return $true
}

Step (T 'ACE Music V1 Flash (~13 ГБ)' 'ACE Music V1 Flash (~13 GB)')
$aceMusicDir = Join-Path $externalDir 'acemusic'
$aceMusicLms = @($AceMusicLm | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim().ToLowerInvariant() } | Where-Object { $_ } | Select-Object -Unique)
$badLm = @($aceMusicLms | Where-Object { -not $amLmInfo.Contains($_) })
if ($badLm.Count) { throw (T "Неизвестная языковая модель ACE Music: $($badLm -join ', ') (есть int4, bf16, fp8)." "Unknown ACE Music language model: $($badLm -join ', ') (there are int4, bf16, fp8).") }
$amSrcDir = Join-Path $aceMusicDir 'src'
# Started by this script: its record of the service (written first) or of the patched source is there. A folder with
# neither was set up by hand (a git checkout, a junction to another install): it is left exactly as it is.
$amStarted = (Test-Path (Join-Path $aceMusicDir 'bin\.remiqora-tag')) -or (Test-Path (Join-Path $amSrcDir '.remiqora-patched'))
$amByHand = (Test-Path $aceMusicDir) -and ((Get-ChildItem -LiteralPath $aceMusicDir -Force -ErrorAction SilentlyContinue | Measure-Object).Count -gt 0) -and -not $amStarted
if ($env:PROCESSOR_ARCHITECTURE -ne 'AMD64') {
    Note (T 'Недоступен на этой платформе: сборка ACE Music для Windows есть только для x64.' 'Not available on this platform: ACE Music is built for Windows x64 only.')
} elseif ($amByHand) {
    Ok (T 'Установлен вручную, оставляю как есть' 'Set up by hand, left as it is')
    Info 'ACE_MUSIC_DIR' $aceMusicDir
} elseif (-not $haveUv) {
    Note (T 'Пропущено: нужен uv.' 'Skipped: uv is needed.')
} else {
    $want = $AceMusic -or $amStarted
    if (-not $want) {
        Note (T 'Песни с вокалом из описания и текста, кавер по нотам. Отдельный движок, пока тестовый; нужно около 13 ГБ видеопамяти.' 'Songs with vocals from a description and lyrics, covers from the notes. A separate engine, still a test one; it needs about 13 GB of video memory.')
        $answer = Ask (T 'Поставить сейчас? (y/N)' 'Install it now? (y/N)') 'N'
        $want = ($null -ne $answer) -and ($answer -match '^[yYдД]')
    }
    if ($want) {
        Note ((T 'Модели под лицензией ACE Music v1 Flash Community License: ' 'The models are under the ACE Music v1 Flash Community License: ') + "https://huggingface.co/$amRepo/blob/$amRevision/LICENSE")
        # a failure here does not stop the rest of the install: the next run picks up where this one stopped
        $aceMusicOk = $false
        try { $aceMusicOk = Install-AceMusic $aceMusicDir $aceMusicLms } catch { Warn $_.Exception.Message }
        if ($aceMusicOk) { Ok (T 'ACE Music готов' 'ACE Music is ready') } else {
            Warn (T 'ACE Music поставлен не полностью: запустите скрипт ещё раз (загрузки продолжатся).' 'ACE Music is not fully installed: run the script again (downloads continue).')
        }
    } else {
        Note (T 'Позже: запустите setup_models.bat -AceMusic.' 'Later: run setup_models.bat -AceMusic.')
    }
}

# ---------------------------------------------------------------- backend/.env
Step (T 'Настройки сервера (backend\.env)' 'Server settings (backend\.env)')
$envExample = Join-Path $root 'backend\.env.example'
$envFile = Join-Path $root 'backend\.env'
$ffmpegBinDir = Find-FfmpegBinDir
if ($ffmpegBinDir) { Info 'FFmpeg:' $ffmpegBinDir } else { Warn (T 'FFmpeg не найден: поставьте его через setup_prereqs.bat.' 'FFmpeg was not found: install it with setup_prereqs.bat.'); $warnings.Add('ffmpeg') }
if (-not (Test-Path $envFile)) {
    $envLines = (Get-Content $envExample) `
        -replace [regex]::Escape('E:\AI\ACE\ACE-Step-1.5'), $aceDir `
        -replace [regex]::Escape('E:\AI\YuE2-3B'), $audioCppDir `
        -replace [regex]::Escape('E:\AI\Demucs'), $demucsDir `
        -replace [regex]::Escape('E:\AI\StableAudio'), $stableAudioDir
    if ($ffmpegBinDir) { $envLines = $envLines -replace [regex]::Escape('E:\AI\ACE\tools\ffmpeg-shared\ffmpeg-master-latest-win64-gpl-shared\bin'), $ffmpegBinDir }
    $envLines | Set-Content $envFile
    Ok (T 'Записан backend\.env с путями к движкам' 'Wrote backend\.env with the engine paths')
    Note (T 'Проверьте в нём CUDA_BIN_DIR для этого компьютера.' 'Check CUDA_BIN_DIR in it for this computer.')
} else {
    Ok (T 'backend\.env уже есть, не трогаю' 'backend\.env already exists, left as it is')
    Info 'ACE_STEP_DIR' $aceDir
    Info 'YUE2_DIR' $audioCppDir
    Info 'DEMUCS_DIR' $demucsDir
    Info 'STABLE_AUDIO_DIR' $stableAudioDir
}

# ---------------------------------------------------------------- done
Write-Host ''
Write-Host ('  ' + (Dim ('─' * 64)))
if ($warnings.Count) {
    Write-Host ('  ' + (C $cAmber '!' -Bold) + ' ' + (C $cAmber ((T 'Установка завершена не полностью, не хватает: ' 'The install is not complete, missing: ') + (($warnings | Select-Object -Unique) -join ', ')) -Bold))
    Note (T 'Поставьте недостающее (setup_prereqs.bat) и запустите install.bat ещё раз.' 'Install what is missing (setup_prereqs.bat) and run install.bat again.')
} else {
    Write-Host ('  ' + (C $cGreen '✓' -Bold) + ' ' + (C $cGreen (T 'Установка завершена.' 'Install finished.') -Bold))
}
Write-Host ('  ' + (T 'Запуск: ' 'Start: ') + (C $cCyan 'prod_run.bat' -Bold) + (T '  ·  для разработки: ' '  ·  for development: ') + (C $cCyan 'dev.bat' -Bold))
Note (T 'Модели ACE-Step скачаются сами при первой генерации.' "ACE-Step's models download by themselves on the first generation.")
Wait-Close
