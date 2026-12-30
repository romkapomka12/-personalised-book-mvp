# Quick start — VS Code / Codex

Починати після owner Merge попереднього функціонального PR та PR Software Factory. Спочатку у своєму локальному репозиторії перевір чистоту робочого дерева й синхронізуй main без втрати локальних змін. Не переключай гілку з незбереженими змінами. Новий функціональний PR стартує лише після погодження scope.

## Один чат — одна роль на етапі

Відкрий окремі нові чати Codex у VS Code. Не потрібно створювати нові акаунти чи копіювати весь проєкт для чату. Чат забезпечує окремий діалог, а не ізоляцію доступу; для одночасного виконання потрібні окремі робочі каталоги або sandbox. Якщо доступний нативний multi-agent режим, можна явно попросити координатора делегувати ролі з чистим контекстом; не вважати його автоматично увімкненим. Ролі є Markdown-файлами, не встановленими плагінами.

### Chat 1 — Orchestrator

```text
Ти Orchestrator для Yours in Story. Прочитай AGENTS.md,
docs/development/software-factory/README.md,
.agents/roles/orchestrator.md та активний Workbench.
Перевір main/PR і стан попереднього етапу. Підготуй task packet за
docs/development/software-factory/task-template.md для наступної
погодженої задачі. Визнач ризик, межі, критерії прийняття,
SHA та ролі. Поки не реалізовуй функціональність.
```

### Chat 2 — QA (спочатку сценарії)

```text
Ти незалежний QA. Прочитай AGENTS.md та .agents/roles/qa.md.
Вхід: погоджений task packet [шлях], базовий SHA [SHA].
Побудуй acceptance-сценарії до перегляду реалізації.
Не змінюй код/feature branch, не відкривай чат Developer.
Поверни незалежний план, сценарії та обмеження.
```

### Chat 3 — Developer (після фіксації критеріїв)

```text
Ти Developer. Прочитай AGENTS.md та .agents/roles/developer.md.
Вхід: task packet [шлях], public QA criteria [посилання],
base SHA [SHA], feature branch [назва].
Реалізуй лише погоджену задачу. Запусти належні тести.
Не змінюй CI, hosted settings, secrets, scope чи acceptance criteria.
Поверни candidate SHA, diff summary і перевірки за handoff-template.md.
Не роби Merge.
```

### Chat 2 — QA (перевірка після реалізації)

```text
Перевір candidate SHA [SHA] проти попередньо зафіксованих сценаріїв.
Використай ізольовану робочу копію без credentials/реальних даних.
Звітуй PASS/FAIL/INCONCLUSIVE, доказ для кожного сценарію.
Не редагуй реалізацію або критерії.
```

### Chat 4 — Code Reviewer

```text
Ти незалежний Code Reviewer. Прочитай AGENTS.md та
.agents/roles/reviewer.md. Вхід: task packet [шлях],
base SHA [SHA], candidate SHA [SHA]. Самостійно перевір diff
та контракти без пояснень Developer. Не редагуй код.
Поверни CLEAR/BLOCK/INCONCLUSIVE, findings з file:line та доказами.
```

Для R2/R3 додай новий чат Security & Architecture з .agents/roles/security-architecture.md; для друку — Print-Tech за .agents/roles/print-tech.md тільки в погодженій задачі. Потім передай всі handoff головному чату: він керує максимум двома раундами виправлень, перевіряє поточний SHA, CI/Preview і готує owner review. Власник вручну приймає рішення про Merge.

Якщо QA/Reviewer працюють локально, не запускай одночасно два verify:full в одному каталозі чи на фіксованому порту. Якщо немає можливості ізолюватися, запускай їх послідовно в чистому окремому контексті. Не надавай privileged MCP/CLI credentials або мережу для задач, яким вони не потрібні.

Інший чат, що має доступ тільки до GitHub, може прочитати [головну специфікацію](README.md), role-файл, задачі і PR за відповідною гілкою. До Merge використовуйте гілку docs/software-factory-v01; після Merge — актуальний main.
