$root = "c:\hugo\liveroad\liveroad-hugo\content"
$count = 0

Get-ChildItem -Path $root -Recurse -Filter *.md | ForEach-Object {
    $path = $_.FullName
    $raw = Get-Content $path -Raw -Encoding UTF8

    if ($raw -match '(?m)^\s*translationKey:.*\r?\n?') {
        $new = $raw -replace '(?m)^\s*translationKey:.*\r?\n?', ''
        Set-Content -Path $path -Value $new -Encoding UTF8 -NoNewline
        Write-Host "Updated: $path"
        $count++
    }
}

Write-Host ""
Write-Host "Готово. Изменено файлов: $count"