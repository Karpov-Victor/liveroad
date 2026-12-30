http://localhost:1313
http://localhost:1313/posts/europe/malta/mlt-2021-04-25-exit-the-matrix/
http://localhost:1313/liveroad/

hugo server --bind 0.0.0.0 --baseURL http://192.168.0.107:1313/
hugo server --bind 0.0.0.0 --baseURL http://192.168.0.107:1313/ --disableFastRender
PS .\dserve.exe --dir docs --port 8000 --compress

hugo --destination docs	собирает сайт и кладёт результат в docs

hugo --destination docs --gc --minify
Это та же сборка, но с двумя дополнительными флагами:
--gc (Garbage Collection): Запускает сборку мусора, удаляя неиспользуемые ресурсы из кэша Hugo. Это не очищает саму папку docs, но помогает поддерживать порядок в служебных файлах.
--minify: Сжимает ваш HTML, CSS и JS, удаляя лишние пробелы и комментарии. Это уменьшает вес страниц и ускоряет загрузку сайта.

hugo --destination docs --cleanDestinationDir --gc --minify
чтобы docs полностью очищалась от старых файлов, вам нужно добавить ещё один флаг --cleanDestinationDir

hugo --destination docs --cleanDestinationDir --gc --baseURL "https://karpov-victor.github.io/liveroad/"
hugo --destination docs --cleanDestinationDir --gc
hugo --cleanDestinationDir --gc

https://www.amcharts.com/svg-maps/

Используемые для фильтрации фотографий теги:
архитектура, природа, горы, море, закат, улица, люди, еда, храм, транспорт

Интерактивные карты:
https://visitedplaces.com
PaintMyMap.com

Переводы
Вариант 1: md-translator (браузерный, бесплатно, ничего не устанавливать)
Это самый простой путь. Открой в браузере сайт tools.newzone.top/en/md-translator, перетащи туда всю папку content/ru/, выбери целевой язык английский и запусти перевод. Инструмент сохраняет front matter, блоки кода, ссылки и формулы - то есть структура Hugo-статей не пострадает. Работает локально, файлы никуда не отправляются. После перевода каждый файл экспортируется отдельно, их нужно разложить в content/en/ с той же структурой каталогов.

=====
проверка
https://www.opengraph.xyz/
https://metatags.io/

--- Отладка для Seo
Вставить в baseof.html после <body{{ if .IsHome }} class="home"{{ end }}>
<!-- DEBUG -->

<br>
<br>
<br>
<br>
<div style="background:#e8f5e9; padding:8px; border-bottom:1px solid #c8e6c9; font-family:monospace; font-size:12px;">
  <strong>OG IMAGE DEBUG:</strong><br>
  <img src="{{ $ogImage }}" alt="og:image" style="max-width:200px; max-height:120px; border:1px solid #ccc; margin:4px 0;">
  <br>
  <small>{{ $ogImage }}</small>
</div>

<div style="background:#fff3cd; color:#856404; padding:8px; font-family:monospace; font-size:12px; border-bottom:1px solid #ffeeba;">
  <strong>DEBUG:</strong><br>
  IsHome      = {{ .IsHome }}<br>
  seo_title   = {{ .Params.seo_title | default "(нет)" }}<br>
  Title       = {{ .Title }}<br>
  Description = {{ .Description | default "(нет)" }}<br>
  Lang        = {{ .Site.Language.Lang }}<br>
  Kind        = {{ .Kind }}
</div>

<!-- end debug -->


=========
Аналитика:
https://pagespeed.web.dev