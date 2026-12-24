http://localhost:1313
http://localhost:1313/posts/europe/malta/mlt-2021-04-25-exit-the-matrix/
http://localhost:1313/liveroad/

hugo server --bind 0.0.0.0 --baseURL http://192.168.0.107:1313/

hugo --destination docs	собирает сайт и кладЄт результат в docs

hugo --destination docs --gc --minify
Ёто та же сборка, но с двум€ дополнительными флагами:
--gc (Garbage Collection): «апускает сборку мусора, удал€€ неиспользуемые ресурсы из кэша Hugo. Ёто не очищает саму папку docs, но помогает поддерживать пор€док в служебных файлах.
--minify: —жимает ваш HTML, CSS и JS, удал€€ лишние пробелы и комментарии. Ёто уменьшает вес страниц и ускор€ет загрузку сайта.

hugo --destination docs --cleanDestinationDir --gc --minify
чтобы docs полностью очищалась от старых файлов, вам нужно добавить ещЄ один флаг Ч --cleanDestinationDir

hugo --destination docs --cleanDestinationDir --gc --baseURL "https://karpov-victor.github.io/liveroad/"
hugo --destination docs --cleanDestinationDir --gc
hugo --cleanDestinationDir --gc

https://www.amcharts.com/svg-maps/

»спользуемые дл€ фильтрации фотографий теги:
архитектура, природа, горы, море, закат, улица, люди, еда, храм, транспорт

»нтерактивные карты:
https://visitedplaces.com
PaintMyMap.com

¬ариант 1: md-translator (браузерный, бесплатно, ничего не устанавливать)
Ёто самый простой путь. ќткрой в браузере сайт tools.newzone.top/en/md-translator, перетащи туда всю папку content/ru/, выбери целевой €зык английский и запусти перевод. »нструмент сохран€ет front matter, блоки кода, ссылки и формулы Ч то есть структура Hugo-статей не пострадает. –аботает локально, файлы никуда не отправл€ютс€. ѕосле перевода каждый файл экспортируетс€ отдельно, их нужно разложить в content/en/ с той же структурой каталогов.