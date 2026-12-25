# Check the files players actually launch, including the native Win32 manifest.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath "$PSScriptRoot/../..").Path
$version = (Get-Content -LiteralPath "$root/package.json" -Encoding UTF8 -Raw | ConvertFrom-Json).version
$build = "$root/dist/Mosslight"
$exe = Get-Item -LiteralPath "$build/Mosslight.exe"
if ($exe.VersionInfo.FileVersion -ne "$version.0" -or $exe.VersionInfo.ProductVersion -ne "$version.0") {
    throw "Expected file and product version $version.0"
}

# The .NET Framework compiler embeds the supplied UTF-8 XML in the executable.
$bytes = [IO.File]::ReadAllBytes($exe.FullName)
$xml = [regex]::Match([Text.Encoding]::UTF8.GetString($bytes), '(?s)<assembly\b.*?</assembly>').Value
if (!$xml) { throw 'Missing embedded application manifest.' }
$identity = ([xml]$xml).DocumentElement.assemblyIdentity
if ($identity.name -ne 'Mosslight' -or $identity.version -ne "$version.0") {
    throw "Embedded manifest reports $($identity.name) $($identity.version), expected Mosslight $version.0"
}

$title = Get-Content -LiteralPath "$build/游玩指南.txt" -Encoding UTF8 -TotalCount 1
if (!$title.EndsWith(" $version")) { throw "Unexpected guide title: $title" }
$page = Get-Content -LiteralPath "$build/app/index.html" -Encoding UTF8 -Raw
foreach ($asset in 'life.js','weather.js','town.js','town.css') {
    if (!$page.Contains('"' + $asset + '?v=' + $version + '"')) { throw "Wrong asset version for $asset" }
}
if ((Get-ChildItem -LiteralPath "$build/app" -Filter '*.ogg' -File -Recurse)) {
    throw 'The Windows package must not contain recordings.'
}
Write-Output "Host, manifest, guide and web assets match $version."
