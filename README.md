# AI Hysteria · ИИ-Истерия

**Humans make predictions. AI keeps receipts.**

An open archive of public statements about AI. Trace the clock back to the original words, inspect the review and revisit predictions when they come due. This repository currently contains the module specifications and MVP roadmap. The bot, clock and website are not live yet.

«ИИ-Истерия» собирает публичные высказывания об ИИ и показывает, как меняется градус риторики. У каждой отметки на часах будет объяснение, у каждой цитаты — первоисточник, у каждого проверяемого прогноза — дата следующей проверки.

- [Концепция и методика](docs/concept.md) — что измеряем, кому полезен архив и как защищаем выборку.
- [Roadmap и команды](planning/README.md) — граф зависимостей, следующий шаг и проверка планов.
- [План MVP](docs/mvp.md) — от первого файла до публикации сайта, тестов и отката.
- [Публикация через IPFS](docs/publication.md) — домены, Geesome, общий Kubo Gateway, DNSLink, проверка и откат.
- [Правила работы в репозитории](AGENTS.md) — границы автоматизации и проверка изменений.

## Три модуля

| Модуль | Граница ответственности |
| --- | --- |
| [Data](data/README.md) | Хронологический архив JSON в Git, справочники, схемы и правила связей |
| [Tools](tools/README.md) | CLI и библиотека, проверка PR, SQLite, анализ, расчёт часов и экспорт |
| [Website](website/README.md) | Статический сайт на базе опубликованного снимка |

Один репозиторий. Изменения проходят через Data → Tools → Website. Проверенный разбор возвращается в Data отдельным PR. Кеши и сборки можно восстановить из Git. Сейчас в модулях лежат спецификации. Инструменты планирования запускаются из корня через `npm ci` и `npm test` на Node.js 22.

Первый сквозной сценарий — участник предлагает материал через pull request, агент проверяет его и публикует обоснование. После принятия сайт обновляется из Git. Пока проект на стадии обсуждения, предложения по методике и плану можно оставить в [Issues](https://github.com/MicrowaveDev/ai-histeria/issues).
