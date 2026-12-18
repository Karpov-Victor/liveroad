# sync-en-posts.ps1
$srcRoot = "content\posts"
$dstRoot = "content\en\posts"

Get-ChildItem -Path $srcRoot -Recurse -Filter "*.md" | ForEach-Object {
    $rel = $_.FullName.Substring((Resolve-Path $srcRoot).Path.Length).TrimStart('\')
    $dst = Join-Path $dstRoot $rel
    $dstDir = Split-Path $dst -Parent
    if (!(Test-Path $dstDir)) { New-Item -ItemType Directory -Path $dstDir -Force | Out-Null }

    # Ключ на основе пути: posts\asia\borneo\_index.md -> asia-borneo
    $key = ($rel -replace '\\', '-' -replace '\.md$', '' -replace '_index$', '' -replace 'index$', '').Trim('-')
    if ($key -eq "") { $key = "posts" }

    # Копируем, если ещё нет
    if (!(Test-Path $dst)) { Copy-Item $_.FullName $dst }

    # Добавляем translationKey в оба файла, если его нет
    foreach ($f in @($_.FullName, $dst)) {
        $content = Get-Content $f -Raw -Encoding UTF8
        if ($content -notmatch 'translationKey') {
            # Вставляем после первой строки --- (YAML front matter)
            if ($content -match '^---\r?\n') {
                $content = $content -replace '^---\r?\n', "---`ntranslationKey: `"$key`"`n"
                Set-Content -Path $f -Value $content -Encoding UTF8 -NoNewline
            }
        }
    }
}