# Only generated builds and test results. Keep original media, archives and SDKs.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Split-Path -Parent $PSScriptRoot)).ProviderPath
if (!(Test-Path -LiteralPath "$root/src/game.js") -or
    (Get-Content -LiteralPath "$root/package.json" -Raw -Encoding UTF8 | ConvertFrom-Json).name -ne 'mosslight') {
    throw 'Mosslight project root not found.'
}
foreach ($folder in 'dist','artifacts\tests') {
    $expected = Join-Path $root $folder
    if (!(Test-Path -LiteralPath $expected)) { continue }
    $dir = Get-Item -LiteralPath $expected -Force
    if (!$dir.PSIsContainer -or $dir.FullName -ne $expected -or
        ($dir.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
        ($dir.Parent.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
        (Get-ChildItem -LiteralPath $expected -Recurse -Force -Attributes ReparsePoint | Select-Object -First 1)) {
        throw "Refusing unexpected build path $expected"
    }
    Remove-Item -LiteralPath $dir.FullName -Recurse -Force
    Write-Output "Cleaned $folder"
}
