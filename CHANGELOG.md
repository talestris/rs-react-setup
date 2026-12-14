# Decision log — Weather Dashboard (Task 1)

## 2026-12-12 — Planning: component decomposition

- **Did:** Sketched the component tree (no code yet): `App` → `SearchBar` (input + button + `UnitsToggle`), result area (`WeatherCard` / `Loader` / `ErrorMessage`), `SavedLocations` → `SavedLocationItem` × N, `ErrorBoundary` (later).
- **Options considered:** How to split the UI into components. Criteria: reusability, own responsibility, testability. Reading: `docs/TASK.md` (Features 2–7).
- **Decision & justification:**
  - `Loader` и `ErrorMessage` — отдельные компоненты: «они могут и будут использоваться в разных местах» (основной поиск + каждый сохранённый элемент при рефетче).
  - `WeatherCard` — отдельный презентационный компонент: «её можно переиспользовать», «только отрисовывает полученные данные».
  - `SavedLocationItem` — отдельный компонент-обёртка: «карточка погоды только отрисовывает данные, а saved location позволяет данными оперировать: обновлять, удалять, переключать статус».
  - `UnitsToggle` — отдельный компонент: «по ТЗ он в одном месте и не переиспользуется, но в нём есть своя логика, его можно тестировать отдельно».
- **Concepts explained:** Два слоя (UI-компоненты vs механизмы/хуки); презентационный компонент vs контейнер-обёртка; хуки встроенные (`useState`/`useEffect`/`useReducer`) vs кастомные (`useLocalStorage`).
- **TODO:** `ErrorBoundary` design — отложено (отдельная тема). Имена компонентов могут уточниться по ходу сборки.

## 2026-12-12 — Planning: state ownership & data flow

- **Did:** Modeled where each piece of state lives (no code yet).
- **Options considered:** Local state vs lifted state. Criteria: who reads + who changes → closest common ancestor; if one component → local. Reading: `docs/hooks.md` → `useState` (Basic Hooks).
- **Decision & justification:**
  - Значение инпута (query) и выбранные единицы (units) — локально в `SearchBar`: «раз читает и меняет только этот компонент — то и состояние в нём же должно жить»; `UnitsToggle` — дочерний для `SearchBar`, общий предок — `SearchBar`.
  - Текущий результат поиска + статус — в `App`: поиск запускается в `SearchBar`, показывается в области результата (разные ветки), общий предок — `App`.
  - Коллекция сохранённых мест — в `App`: «Состояние коллекции живёт в App, меняют состояния действия пользователя (привязанные к кнопкам события), а localStorage — это хранилище». Добавление из области результата, удаление/рефетч из элементов, показ списком → разные ветки → `App`.
- **Concepts explained:** Lifting state up / ближайший общий предок; «кто читает / кто меняет»; controlled-инпут; состояние (React, источник правды) vs персистентность (localStorage — сохранённая копия, побочный эффект); роль `useLocalStorage` — связать React-состояние и localStorage.
- **TODO:** **`useState` vs `useReducer` для коллекции + per-item lifecycle — ОТКРЫТОЕ решение: студент читает `docs/hooks.md` (`useState` / `useReducer`) и выбирает с обоснованием.** Далее по плану: `useLocalStorage` (кастомный хук), `useEffect` cleanup, `ErrorBoundary` design, testing strategy — ещё не достигнуты.

## 2026-12-13 — SearchBar: controlled input (useState)

- **Did:** Student wrote `SearchBar` with a controlled city input: `useState('')` for `query`, `<input value={query} onChange={(e) => setQuery(e.target.value)}>`. First working component, authored by the student.
- **Options considered:** Local vs lifted state for the query (planning decision: local to `SearchBar`); controlled input via `useState` per Feature 2.
- **Decision & justification:** Implements the planning decision — query local to `SearchBar`: «раз читает и меняет только этот компонент — то и состояние в нём же должно жить».
- **Concepts explained:** Controlled input (`value` reads state, `onChange` updates via `e.target.value`); JSX vs HTML (`htmlFor`, `className`); assistant reads the saved file from disk.
- **TODO:** Render `<SearchBar />` in `App`, verify via `pnpm dev`; then form + `onSubmit` + units toggle. Style polish: self-closing `<input />`, remove unnecessary fragment.

## 2026-12-14 — Note: merged latest template changes

- **Did:** Added remote `template` (rolling-scopes-school/rs-react-setup), merged `template/functional-components` with `--allow-unrelated-histories`. Incoming: coverage `include: ['src/**/*.{js,jsx,ts,tsx}']` fix (count untested src files) + coaching-skills YAML frontmatter fixes.
- **Conflicts resolved:** skills → template version; `CHANGELOG.md` / `src/App.tsx` → student work preserved; `vite.config.ts` → student `server` block + template coverage `include` combined.
- **Verified:** harness intact; lint / format / test / build green.
- **TODO:** SearchBar behavior test still needed for coverage (`onChange` uncovered, 75% < 80%) — the template merge does not fix this.
