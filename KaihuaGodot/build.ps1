param(
    [string]$Campus=(Join-Path $PSScriptRoot '..'),
    [string]$Tools='E:/游戏开发/tools'
)
$ErrorActionPreference='Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    foreach ($folder in 'work/godot','work/profile','work/test','play') {
        if (!(Test-Path -LiteralPath $folder)) {New-Item -ItemType Directory -Path $folder | Out-Null}
    }
    $engine='Godot_v4.7.2-stable_win64'
    foreach($suffix in '.exe','_console.exe'){
        Copy-Item -LiteralPath (Join-Path $Tools "godot/$engine$suffix") -Destination 'work/godot'
    }
    if (!(Test-Path -LiteralPath 'work/godot/_sc_')) {New-Item -ItemType File -Path 'work/godot/_sc_' | Out-Null}
    Copy-Item -LiteralPath (Join-Path $Tools 'templates/windows_release_x86_64.exe') -Destination 'work'
    $godot=Join-Path $PSScriptRoot "work/godot/$($engine)_console.exe"
    python -B -X utf8 prepare.py $Campus
    if ($LASTEXITCODE -ne 0) {throw "Model conversion failed"}
    & $godot --headless --path source --log-file "$PSScriptRoot/work/check.log" --quit-after 2 -- --check
    if ($LASTEXITCODE -ne 0) {throw "Scene check failed"}
    & $godot --headless --path source --log-file "$PSScriptRoot/work/export.log" --export-release Windows "$PSScriptRoot/play/Kaihua.exe"
    if ($LASTEXITCODE -ne 0) {throw "Windows release failed"}
    & $godot --headless --path . --script license.gd --log-file "$PSScriptRoot/work/license.log"
    if ($LASTEXITCODE -ne 0) {throw "License extraction failed"}
} finally {
    Pop-Location
}
