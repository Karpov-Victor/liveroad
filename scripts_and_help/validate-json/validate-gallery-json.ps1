param(
    [Parameter(Mandatory=$true)][string]$File,
    [Parameter(Mandatory=$true)][string]$Langs
)

$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DataRoot  = Join-Path $ScriptDir '..\..\data'

$langList = $Langs -split '[,\s]+' | Where-Object { $_ -and $_.Trim() -ne '' } | ForEach-Object { $_.Trim().ToLower() }
if ($langList.Count -eq 0) { throw "Не указаны языки" }
if ($langList -notcontains 'ru') { $langList = @('ru') + $langList }

$OrigPath = Join-Path $DataRoot ("ru\{0}" -f $File)
if (-not (Test-Path -LiteralPath $OrigPath)) { throw "Оригинал не найден: $OrigPath" }

function Read-JsonArray([string]$path) {
    $raw = Get-Content -LiteralPath $path -Raw -Encoding UTF8
    $obj = $raw | ConvertFrom-Json
    if ($null -eq $obj) { throw "Пустой JSON: $path" }
    return @($obj)
}

$orig = Read-JsonArray $OrigPath
$origCount = $orig.Count

# --- эталон по order: order -> запись ---
$origByOrder = @{}
foreach ($it in $orig) { $origByOrder[[string]$it.order] = $it }

# --- глобально допустимые ключи и типы ---
$allowedKeys = New-Object System.Collections.Generic.HashSet[string]
$keyTypes    = @{}
foreach ($it in $orig) {
    foreach ($p in $it.PSObject.Properties) {
        [void]$allowedKeys.Add($p.Name)
        if (-not $keyTypes.ContainsKey($p.Name)) {
            $keyTypes[$p.Name] = New-Object System.Collections.Generic.HashSet[string]
        }
        $v = $p.Value
        $t = if ($null -eq $v) { 'Null' } else { $v.GetType().Name }
        [void]$keyTypes[$p.Name].Add($t)
    }
}

$origSrc   = $orig | ForEach-Object { $_.src }   | Sort-Object
$origOrder = $orig | ForEach-Object { $_.order } | Sort-Object

Write-Host ("ОРИГИНАЛ: {0}" -f $OrigPath) -ForegroundColor Cyan
Write-Host ("  записей={0}, уникальных src={1}, уникальных order={2}, ключей в схеме={3}" -f `
    $origCount, ($origSrc | Select-Object -Unique).Count, ($origOrder | Select-Object -Unique).Count, $allowedKeys.Count)
Write-Host ("  ключи: {0}" -f (($allowedKeys | Sort-Object) -join ', '))
Write-Host ""

$allOk = $true
$globalStats = [ordered]@{
    Langs       = $langList.Count
    FilesOk     = 0
    FilesFailed = 0
    ItemsTotal  = 0
    ItemsOk     = 0
    ItemsBad    = 0
}

foreach ($lang in $langList) {
    Write-Host ("=== [{0}] {1} ===" -f $lang, $File) -ForegroundColor Cyan
    $path = Join-Path $DataRoot ("{0}\{1}" -f $lang, $File)

    if (-not (Test-Path -LiteralPath $path)) {
        Write-Host ("  ФАЙЛ НЕ НАЙДЕН: {0}" -f $path) -ForegroundColor Red
        $allOk = $false; $globalStats.FilesFailed++; continue
    }

    try { $items = Read-JsonArray $path }
    catch {
        Write-Host ("  НЕКОРРЕКТНЫЙ JSON: {0}" -f $_.Exception.Message) -ForegroundColor Red
        $allOk = $false; $globalStats.FilesFailed++; continue
    }

    $globalStats.ItemsTotal += $items.Count

    $errs      = New-Object System.Collections.Generic.List[string]
    $itemBad   = New-Object System.Collections.Generic.HashSet[int]
    $fieldErrs = @{}

    function Add-Err([string]$msg, [int]$idx) {
        $errs.Add($msg)
        if ($idx -ge 0) { [void]$itemBad.Add($idx) }
    }
    function Bump-Field([string]$f) {
        if (-not $fieldErrs.ContainsKey($f)) { $fieldErrs[$f] = 0 }
        $fieldErrs[$f]++
    }

    # 1) количество
    if ($items.Count -ne $origCount) {
        Add-Err ("количество: ожидалось {0}, получено {1}" -f $origCount, $items.Count) -1
        Bump-Field 'количество'
    }

    # --- сопоставление по order ---
    $langByOrder = @{}
    for ($i = 0; $i -lt $items.Count; $i++) {
        $o = [string]$items[$i].order
        if ($langByOrder.ContainsKey($o)) {
            Add-Err ("запись[{0}]: дублирующийся order {1}" -f $i, $o) $i
            Bump-Field 'order:дубль'
        } else {
            $langByOrder[$o] = @{ idx = $i; item = $items[$i] }
        }
    }

    $missingOrders = @($origByOrder.Keys | Where-Object { -not $langByOrder.ContainsKey($_) } | Sort-Object)
    $extraOrders   = @($langByOrder.Keys   | Where-Object { -not $origByOrder.ContainsKey($_) } | Sort-Object)

    foreach ($o in $missingOrders) { Add-Err ("order {0}: отсутствует в {1}" -f $o, $lang) -1; Bump-Field 'order:отсутствует' }
    foreach ($o in $extraOrders)   { Add-Err ("order {0}: лишний в {1}"      -f $o, $lang) -1; Bump-Field 'order:лишний' }

    # 2) сравнение каждой записи с её оригиналом (по order)
    foreach ($o in $origByOrder.Keys) {
        if (-not $langByOrder.ContainsKey($o)) { continue }
        $oi    = $origByOrder[$o]
        $li    = $langByOrder[$o].item
        $liIdx = $langByOrder[$o].idx

        $oKeys = $oi.PSObject.Properties.Name
        $lKeys = $li.PSObject.Properties.Name

        $missing = @($oKeys | Where-Object { $lKeys -notcontains $_ })
        $extra   = @($lKeys | Where-Object { $oKeys -notcontains $_ })

        if ($missing.Count) {
            Add-Err ("order {0} (запись[{1}]): отсутствуют ключи: {2}" -f $o, $liIdx, ($missing -join ', ')) $liIdx
            foreach ($m in $missing) { Bump-Field ("нет:" + $m) }
        }
        if ($extra.Count) {
            Add-Err ("order {0} (запись[{1}]): лишние ключи: {2}" -f $o, $liIdx, ($extra -join ', ')) $liIdx
            foreach ($e in $extra) { Bump-Field ("лишний:" + $e) }
        }

        # типы — по каждому ключу относительно оригинала
        foreach ($k in $oKeys) {
            if ($lKeys -notcontains $k) { continue }
            $ov = $oi.$k
            $lv = $li.$k
            $ot = if ($null -eq $ov) { 'Null' } else { $ov.GetType().Name }
            $lt = if ($null -eq $lv) { 'Null' } else { $lv.GetType().Name }
            if ($ot -ne $lt) {
                Add-Err ("order {0} (запись[{1}]).{2}: тип {3} не совпадает с оригиналом ({4})" -f $o, $liIdx, $k, $lt, $ot) $liIdx
                Bump-Field ("тип:" + $k)
            }
        }

        # tags — массив строк
        if ($lKeys -contains 'tags') {
            if ($li.tags -isnot [System.Array]) {
                Add-Err ("order {0} (запись[{1}]): tags не является массивом" -f $o, $liIdx) $liIdx
                Bump-Field 'tags'
            } else {
                foreach ($t in $li.tags) {
                    if ($t -isnot [string]) {
                        Add-Err ("order {0} (запись[{1}]): tags содержит не строку" -f $o, $liIdx) $liIdx
                        Bump-Field 'tags'; break
                    }
                }
            }
        }

        # src должен совпадать с оригиналом для этого order
        if ($lKeys -contains 'src' -and $oKeys -contains 'src') {
            if ($li.src -ne $oi.src) {
                Add-Err ("order {0} (запись[{1}]).src: '{2}' не совпадает с оригиналом '{3}'" -f $o, $liIdx, $li.src, $oi.src) $liIdx
                Bump-Field 'src:несовпадение'
            }
        }
    }

    # 3) src — множество
    $src = $items | ForEach-Object { $_.src } | Sort-Object
    $srcDiff = Compare-Object $origSrc $src
    $srcMissing = @(); $srcExtra = @()
    if ($srcDiff) {
        $srcMissing = @($srcDiff | Where-Object SideIndicator -eq '<=' | ForEach-Object InputObject)
        $srcExtra   = @($srcDiff | Where-Object SideIndicator -eq '=>' | ForEach-Object InputObject)
        if ($srcMissing.Count) { Add-Err ("src отсутствуют: {0}" -f ($srcMissing -join ', ')) -1; Bump-Field 'src:отсутствует' }
        if ($srcExtra.Count)   { Add-Err ("src лишние: {0}"      -f ($srcExtra -join ', '))   -1; Bump-Field 'src:лишний' }
    }

    # --- статистика по языку ---
    $itemsOk  = $items.Count - $itemBad.Count
    $itemsBad = $itemBad.Count
    $srcUniq  = ($src | Select-Object -Unique).Count
    $ordUniq  = (($items | ForEach-Object { $_.order }) | Select-Object -Unique).Count
    $globalStats.ItemsOk  += $itemsOk
    $globalStats.ItemsBad += $itemsBad

    if ($errs.Count -eq 0) {
        $globalStats.FilesOk++
        Write-Host ("  ОК  ({0} записей, структура совпадает с ru)" -f $items.Count) -ForegroundColor Green
    } else {
        $allOk = $false
        $globalStats.FilesFailed++
        Write-Host ("  ОШИБКИ ({0} сообщений, проблемных записей {1} из {2}):" -f $errs.Count, $itemsBad, $items.Count) -ForegroundColor Red
        foreach ($e in $errs) { Write-Host ("    - {0}" -f $e) -ForegroundColor Red }
    }

    Write-Host ("  записей: всего={0}, ок={1}, с ошибками={2}" -f $items.Count, $itemsOk, $itemsBad)
    Write-Host ("  src: уникальных={0}, отсутствует={1}, лишних={2}" -f $srcUniq, $srcMissing.Count, $srcExtra.Count)
    Write-Host ("  order: уникальных={0}, отсутствует={1}, лишних={2}" -f $ordUniq, $missingOrders.Count, $extraOrders.Count)
    if ($fieldErrs.Count) {
        Write-Host "  по полям:"
        foreach ($k in ($fieldErrs.Keys | Sort-Object)) {
            Write-Host ("    {0,-24} {1}" -f $k, $fieldErrs[$k])
        }
    }
    Write-Host ""
}

Write-Host "========== ИТОГ ==========" -ForegroundColor Cyan
Write-Host ("записей в оригинале : {0}  (уникальных src={1}, уникальных order={2})" -f `
    $origCount, ($origSrc | Select-Object -Unique).Count, ($origOrder | Select-Object -Unique).Count)
Write-Host ("языков              : {0}" -f $globalStats.Langs)
Write-Host ("файлов ок / с ошибками : {0} / {1}" -f $globalStats.FilesOk, $globalStats.FilesFailed)
Write-Host ("записей всего       : {0}" -f $globalStats.ItemsTotal)
Write-Host ("записей ок / с ошибками : {0} / {1}" -f $globalStats.ItemsOk, $globalStats.ItemsBad)

if ($allOk) { Write-Host "ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ" -ForegroundColor Green; exit 0 }
else        { Write-Host "ПРОВЕРКА НЕ ПРОЙДЕНА"  -ForegroundColor Red;   exit 1 }