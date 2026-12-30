param(
    [int]$DeleteLessThan = 3,
    [switch]$Remove
)

$ErrorActionPreference = "Stop"

# --- Папка скрипта (там же бэкапы и отчёты) ---
$scriptDir = $PSScriptRoot
if (-not $scriptDir) { $scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path }

# --- Оригинальный gallery.json (относительно скрипта) ---
$path = [System.IO.Path]::GetFullPath((Join-Path $scriptDir "..\..\data\ru\gallery.json"))

# --- Бэкапы и отчёты — рядом со скриптом ---
$backupDir = Join-Path $scriptDir "backups"
$reportDir = Join-Path $scriptDir "reports"
New-Item -ItemType Directory -Force -Path $backupDir, $reportDir | Out-Null

if (-not (Test-Path $path)) {
    Write-Host "Файл не найден: $path" -ForegroundColor Red
    exit 1
}

# --- 1. Читаем и проверяем JSON ---
try {
    $raw  = Get-Content $path -Raw -Encoding UTF8
    $json = $raw | ConvertFrom-Json
} catch {
    Write-Host "Ошибка чтения JSON: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# --- 2. Считаем частоты тегов ---
$stats = $json | ForEach-Object { $_.tags } |
         Where-Object { $_ } |
         Group-Object |
         Sort-Object Count -Descending

$total = ($stats | Measure-Object -Property Count -Sum).Sum

Write-Host "Уникальных тегов: $($stats.Count) | Всего использований: $total`n"
$stats | Format-Table @{Name='Тег';Expression={$_.Name}}, @{Name='Кол-во';Expression={$_.Count}} -AutoSize

# --- 3. Кандидаты на удаление ---
$rare = $stats | Where-Object { $_.Count -lt $DeleteLessThan }
$rareNames = @($rare | ForEach-Object { $_.Name })

Write-Host "`nРедкие теги (меньше $DeleteLessThan использований):" -ForegroundColor Yellow
if ($rare) {
    $rare | Format-Table @{Name='Тег';Expression={$_.Name}}, @{Name='Кол-во';Expression={$_.Count}} -AutoSize
} else {
    Write-Host "  (нет)"
}

# --- 4. Отчёт сохраняем всегда ---
$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$reportFile = Join-Path $reportDir "tag_stats_$stamp.json"
$stats | Select-Object @{N='tag';E={$_.Name}}, @{N='count';E={$_.Count}} |
    ConvertTo-Json -Depth 5 |
    Set-Content -Path $reportFile -Encoding UTF8
Write-Host "`nОтчёт сохранён: $reportFile" -ForegroundColor Green

# --- 5. Если редких тегов нет — пропускаем массовое удаление, но идём в ручной режим ---
$hasRare = $rareNames.Count -gt 0
if (-not $hasRare) {
    Write-Host "`nРедких тегов (меньше $DeleteLessThan использований) нет. Массовое удаление пропущено." -ForegroundColor Yellow
}

# ============================================================
# БЛОК 6. ПОДТВЕРЖДЕНИЕ МАССОВОГО УДАЛЕНИЯ
# ============================================================
$doRemove = $false

if ($hasRare) {
    if ($Remove) {
        $doRemove = $true
    } else {
        Write-Host "`nУдалить эти $($rareNames.Count) тегов из gallery.json? (y/n)" -ForegroundColor Cyan
        $answer = Read-Host "Введите yes (да) для удаления, любой другой ввод — отмена"
        if ($answer.Trim() -in @('yes', 'да')) { $doRemove = $true }
    }
}

# ============================================================
# БЛОК 7–10. МАССОВОЕ УДАЛЕНИЕ (только если подтверждено)
# ============================================================
if ($doRemove -and $hasRare) {

    # --- 7. Бэкап перед изменением ---
    $backup = Join-Path $backupDir "gallery_$stamp.json.bak"
    Copy-Item $path $backup -Force
    Write-Host "`nБэкап создан: $backup" -ForegroundColor Green

    # --- 8. Удаляем редкие теги из всех записей ---
    $removed = 0
    foreach ($item in $json) {
        if ($null -ne $item.tags) {
            $oldCount = @($item.tags).Count
            $newTags  = @($item.tags | Where-Object { $rareNames -notcontains $_ })
            $removed += ($oldCount - $newTags.Count)
            $item.tags = $newTags
        }
    }

    # --- 9. Пишем во временный файл и проверяем валидность ---
    $tmp = "$path.tmp"
    try {
        $json | ConvertTo-Json -Depth 10 |
            Set-Content -Path $tmp -Encoding UTF8

        $check = Get-Content $tmp -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($null -eq $check) { throw "Пустой результат" }
    } catch {
        # Ошибка — оригинал не трогаем
        Write-Host "Ошибка записи/проверки: $($_.Exception.Message)" -ForegroundColor Red
        if (Test-Path $tmp) { Remove-Item $tmp -Force }
        Write-Host "Изменения НЕ применены. Оригинал не тронут." -ForegroundColor Yellow
        exit 1
    }

    # --- 10. Атомарная замена оригинала ---
    Move-Item $tmp $path -Force
    Write-Host "`nУдалено использований тегов: $removed" -ForegroundColor Green
    Write-Host "Откат: Copy-Item '$backup' '$path' -Force" -ForegroundColor Cyan

} else {
    # Массовое удаление отменено — идём в ручной режим
    Write-Host "`nМассовое удаление отменено. Переходим к ручному режиму." -ForegroundColor Yellow
}

# ============================================================
# БЛОК 11. РУЧНОЕ УДАЛЕНИЕ КОНКРЕТНЫХ ТЕГОВ (всегда)
# ============================================================
Write-Host "`n--- Ручное удаление тегов ---" -ForegroundColor Cyan
Write-Host "Введите тег для удаления из всех записей (или Enter / 'exit' для выхода)."

$manualRemovedTotal = 0
$manualTags = @()

# --- 11.1. Цикл ввода тегов ---
while ($true) {
    $tag = Read-Host "Тег"

    # Пустой ввод или exit — выход из цикла
    if ([string]::IsNullOrWhiteSpace($tag)) { break }
    if ($tag.Trim().ToLower() -eq 'exit') { break }

    $tag = $tag.Trim()

    # Предупреждение, если тег уже был в редких
    if ($rareNames -contains $tag) {
        Write-Host "  (этот тег уже был в списке редких — возможно, уже удалён)" -ForegroundColor Yellow
    }

    # --- 11.2. Удаляем тег из всех записей ---
    $count = 0
    foreach ($item in $json) {
        if ($null -ne $item.tags -and $item.tags -contains $tag) {
            $item.tags = @($item.tags | Where-Object { $_ -ne $tag })
            $count++
        }
    }

    if ($count -gt 0) {
        Write-Host "  Удалён тег '$tag' из $count записей." -ForegroundColor Green
        $manualRemovedTotal += $count
        $manualTags += $tag
    } else {
        Write-Host "  Тег '$tag' не найден." -ForegroundColor Yellow
    }
}

# --- 11.3. Если что-то удалили вручную — сохраняем с бэкапом и проверкой ---
if ($manualRemovedTotal -gt 0) {
    $stamp2 = Get-Date -Format "yyyyMMdd_HHmmss"
    $backup2 = Join-Path $backupDir "gallery_manual_$stamp2.json.bak"
    Copy-Item $path $backup2 -Force
    Write-Host "`nБэкап создан: $backup2" -ForegroundColor Green

    $tmp = "$path.tmp"
    try {
        $json | ConvertTo-Json -Depth 10 |
            Set-Content -Path $tmp -Encoding UTF8
        $check = Get-Content $tmp -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($null -eq $check) { throw "Пустой результат" }
    } catch {
        Write-Host "Ошибка записи/проверки: $($_.Exception.Message)" -ForegroundColor Red
        if (Test-Path $tmp) { Remove-Item $tmp -Force }
        Write-Host "Изменения НЕ применены. Оригинал не тронут." -ForegroundColor Yellow
        exit 1
    }

    Move-Item $tmp $path -Force
    Write-Host "`nРучное удаление завершено. Удалено использований: $manualRemovedTotal" -ForegroundColor Green
    Write-Host "Затронутые теги: $($manualTags -join ', ')" -ForegroundColor Cyan
    Write-Host "Откат: Copy-Item '$backup2' '$path' -Force" -ForegroundColor Cyan
} else {
    Write-Host "`nРучное удаление: ничего не изменено." -ForegroundColor Yellow
}