# Package only release inputs. Never traverse the workspace, archives or profiles.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'
$runtime = Join-Path $dist 'Mosslight'
$version = (Get-Content -LiteralPath "$root/package.json" -Raw -Encoding UTF8 | ConvertFrom-Json).version
if ((Get-Item -LiteralPath "$runtime/Mosslight.exe").VersionInfo.FileVersion -ne "$version.0") {
    throw 'Rebuild the Windows host for the current package version.'
}

function New-MossArchive([string]$name, [string]$base, [string[]]$files) {
    $destination = Join-Path $dist $name
    $temp = "$destination.part"
    if (Test-Path -LiteralPath $temp) { throw "Unfinished package $temp. Check the previous run." }
    $zip = [IO.Compression.ZipFile]::Open($temp, 'Create', [Text.Encoding]::UTF8)
    try {
        foreach ($relative in ($files | Sort-Object -Unique)) {
            $file = Get-Item -LiteralPath (Join-Path $base $relative) -Force
            if ($file.PSIsContainer -or $file.Attributes -band [IO.FileAttributes]::ReparsePoint) {
                throw "Invalid package input $relative"
            }
            $entry = 'Mosslight/' + $relative.Replace('\','/')
            $null = [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $entry, 'Optimal')
        }
    } finally { $zip.Dispose() }
    Move-Item -LiteralPath $temp -Destination $destination -Force
    Write-Output "Packed $destination ($($files.Count) files)"
}

$release = @(
    'Mosslight.exe', '游玩指南.txt', 'WebView2Loader.dll',
    'Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll',
    'WebView2-LICENSE.txt', 'WebView2-NOTICE.txt',
    'app/index.html', 'app/life.js', 'app/weather.js', 'app/ThirdParty.txt',
    'app/town.js', 'app/town.css', 'app/town.js.LEGAL.txt'
)
$tracks = @()
foreach ($season in 'spring','summer','autumn','winter') {
    foreach ($period in 'day','evening','night') {
        $tracks += "$season-$period.ogg"
    }
}
$release += $tracks | ForEach-Object { "app/music/$_" }
$source = @('README.md', '.gitignore', '.editorconfig', 'package.json', 'package-lock.json')
$source += $tracks | ForEach-Object { "src/audio/music/$_" }
foreach ($dir in 'src','host','scripts','tests','docs') {
    $source += Get-ChildItem -LiteralPath (Join-Path $root $dir) -File -Recurse -Force |
        Where-Object { $_.Extension -in '.js','.jsx','.cjs','.css','.html','.cs','.ps1','.manifest','.ico','.txt','.md','.py' } |
        ForEach-Object { $_.FullName.Substring($root.Length + 1) }
}
New-MossArchive 'Mosslight-Source.zip' $root $source
New-MossArchive 'Mosslight-Windows-x64.zip' $runtime $release
