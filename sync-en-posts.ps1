запуск отсюда cd c:\hugo\liveroad\liveroad-hugo
powershell -ExecutionPolicy Bypass -File add-translation-key.ps1

# add-translation-key.ps1
$root = "content\posts"

Get-ChildItem -Path $root -Recurse -Filter "index.md" | ForEach-Object {
    $file = $_.FullName
    $folder = Split-Path $file -Parent
    $name = Split-Path $folder -Leaf
    $key = "$name-key"

    $content = Get-Content $file -Raw -Encoding UTF8

    if ($content -match 'translationKey') {
        Write-Host "SKIP (already has key): $file"
        return
    }

    if ($content -match '^---\r?\n') {
        $content = $content -replace '^---\r?\n', "---`ntranslationKey: `"$key`"`n"
        Set-Content -Path $file -Value $content -Encoding UTF8 -NoNewline
        Write-Host "OK: $file -> $key"
    } else {
        Write-Host "WARN (no YAML front matter): $file"
    }
}