param(
    [int]$Parts = 3
)

$ErrorActionPreference = 'Stop'

# --- относительные пути от папки скрипта ---
$ScriptDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$SourceFile = Join-Path $ScriptDir '..\..\data\ru\gallery.json' | Resolve-Path -ErrorAction Stop
$OutDir     = Join-Path $ScriptDir 'parts'

if ($Parts -lt 1) { throw "Parts must be >= 1 (got $Parts)" }

# --- читаем оригинал (только чтение) ---
$raw = Get-Content -LiteralPath $SourceFile -Raw -Encoding UTF8

# --- парсим JSON в массив записей ---
$items = $raw | ConvertFrom-Json
if ($null -eq $items) { throw "Source JSON is empty or not an array" }
$items = @($items)
$total = $items.Count
if ($total -eq 0) { throw "Source JSON array is empty" }

if ($Parts -gt $total) {
    Write-Warning "Parts ($Parts) > items ($total). Clamping Parts to $total."
    $Parts = $total
}

# --- границы частей: режем строго по записям (элементам массива) ---
$base = [math]::Floor($total / $Parts)
$rem  = $total % $Parts

# --- создаём папку для кусков ---
if (Test-Path -LiteralPath $OutDir) {
    Remove-Item -LiteralPath $OutDir -Recurse -Force
}
New-Item -ItemType Directory -Path $OutDir | Out-Null

# --- режем и пишем ---
$index = 0
for ($p = 0; $p -lt $Parts; $p++) {
    $size = $base + $(if ($p -lt $rem) { 1 } else { 0 })
    if ($size -le 0) { continue }

    # граница всегда между записями: берём срез массива
    $chunk = $items[$index..($index + $size - 1)]
    $index += $size

    $outFile = Join-Path $OutDir ("gallery-{0}.json" -f ($p + 1))
    $json = $chunk | ConvertTo-Json -Depth 100

    # UTF-8 без BOM
    [System.IO.File]::WriteAllText($outFile, $json, (New-Object System.Text.UTF8Encoding($false)))

    Write-Host ("  {0}  ({1} items)" -f $outFile, $size)
}

Write-Host ""
Write-Host ("Done. {0} items -> {1} parts in {2}" -f $total, $Parts, $OutDir)