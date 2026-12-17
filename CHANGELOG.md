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

## 2026-12-14 — Testing strategy: behavior, not internals

- **Did:** Decided the testing approach; first target: `SearchBar` controlled input (to cover `onChange` and reach coverage ≥80%).
- **Options considered:** Test user-visible behavior vs implementation details. Criteria: test what matters to the user; robust to refactoring (renaming internals shouldn't break tests). Tools: RTL + `userEvent`. Reading: `docs/README.md` → Testing strategy (Vitest / RTL).
- **Decision & justification:** Test behavior: «имеет смысл тестировать поведение пользователя, а не внутренности… тест не должен сломаться, если я переименую переменные внутри компонента». For `SearchBar`: input renders + user can type a location name.
- **Concepts explained:** Behavior vs implementation testing; role-based queries; render → interact → assert.
- **TODO:** Student writes `SearchBar.test.tsx`; verify coverage ≥80%.

## 2026-12-14 — SearchBar behavior test (student-authored)

- **Did:** Student wrote `src/SearchBar.test.tsx`: render → `getByRole('textbox')` → `await user.type(input, 'London')` → `expect(input).toHaveValue('London')`. Covers the `onChange` handler.
- **Options considered:** Behavior vs implementation testing (decided above: behavior). Role-based query + `userEvent` per RTL guidance.
- **Decision & justification:** Implements the testing-strategy decision — assert user-visible behavior (typing shows text), robust to internal renames.
- **Concepts explained:** render (jsdom, no browser), role-based queries, async `userEvent`, jest-dom `toHaveValue`.
- **Result:** Coverage 100% (statements/lines/functions), 2 tests pass, lint/format clean → CI coverage threshold met.

## 2026-12-14 — SearchBar: form + submit + accessible label

- **Did:** Student wrapped the controlled input in `<form onSubmit>` with a submit button and accessible `<label htmlFor>` + `id`; `handleSubmit` typed `SubmitEvent<HTMLFormElement>` with `preventDefault()`. Fetch to be wired in Feature 3.
- **Options considered:** Form structure per Feature 2; controlled input already decided in planning.
- **Decision & justification:** Implements Feature 2 (layout/search) — form gives submit-on-Enter + button; label gives accessibility.
- **Concepts explained:** Form `onSubmit` vs button click; `preventDefault` (no page reload in SPA); commit type `feat` vs `refactor`.
- **TODO:** `UnitsToggle`; wire fetch (Feature 3).

## 2026-12-14 — State tool for SavedLocations collection: useReducer

- **Did:** Decided the state tool for the saved-locations collection + per-item fetch lifecycle. Student also created `src/types/weather.ts` (Units, Status, WeatherData, SavedLocation, LocationsAction discriminated union) and `UnitsToggle`, wired into `SearchBar` (with `onSearch` callback up).
- **Options considered:** `useState` vs `useReducer`. Criteria: consistency of add/remove/refetch as the collection changes; expressing each item's idle→loading→success/error lifecycle; unit-testing the update logic in isolation. Reading: `docs/hooks.md` → useState / useReducer.
- **Decision & justification:** `useReducer` — «у каждого элемента коллекции есть собственный жизненный цикл (idle/loading и т.д.), и есть несколько взаимосвязанных операций (добавление/удаление/обновление/результат или ошибка). useReducer эти переходы собирает в одной функции, и эту функцию легко покрыть изолированными юнит-тестами».
- **Concepts explained:** Reducer as pure `(state, action) → state`; discriminated-union actions; isolated reducer unit tests (no React/DOM).
- **TODO:** Implement reducer + unit tests; fix `requestIdd` typo; `useLocalStorage` persistence (custom-hook decision); wire fetch via `useEffect`.

## 2026-12-14 — Note: weather field naming (`temp`)

- **Decision & justification:** Student keeps `temp` rather than the spec's example `tempC`: «у нас две метрические системы, не только Цельсий, поэтому логичнее просто temp». Admin confirmed (Discord) the interfaces are examples and may be changed. Stored `temp` is in the location's `units`; refetch uses the stored per-location units.

## 2026-12-15 — locationsReducer implemented + unit tests (student-authored)

- **Did:** Student wrote `src/state/locationsReducer.ts` (pure, immutable, exhaustive switch over `LocationsAction`; duplicate-guard on add) and `locationsReducer.test.ts` (6 tests: add/immutability, duplicate, remove, fetch start/success/error). Fixed a test assertion typo (`.status` → `.error`).
- **Options considered:** Implements the `useReducer` decision; reducer kept in a separate module for isolated testing.
- **Decision & justification:** Pure reducer in its own file so it is unit-testable without React (per the testing-strategy decision).
- **Concepts explained:** Immutable updates (spread/filter/map); exhaustive discriminated-union switch; isolated reducer tests.
- **Result:** Reducer 100% statement coverage; 8 tests pass overall. Overall coverage 77.77% (<80%) — new `SearchBar` submit + `UnitsToggle` code still needs behavior tests.
- **TODO:** Behavior tests for `SearchBar` submit + `UnitsToggle`; `useLocalStorage`; wire fetch via `useEffect`.

## 2026-12-15 — Behavior tests: SearchBar submit + UnitsToggle; coverage 100%

- **Did:** Student split reducer tests into top-level `describe`s (ADD/REMOVE, fetch lifecycle, targeted updates) to satisfy `max-lines-per-function`; added `SearchBar` submit tests (`vi.fn` mock, trim, empty/whitespace guard) and `UnitsToggle` test (combobox + `selectOptions`).
- **Options considered:** Split into describes vs relax lint config for test files — chose split (no config change, better grouping).
- **Decision & justification:** Separate top-level describes (nesting would not shorten the outer callback); behavior tests per the testing-strategy decision.
- **Concepts explained:** `vi.fn` / `toHaveBeenCalledWith`; role-based queries (textbox, button, combobox); `userEvent.selectOptions`; `max-lines-per-function` counts `describe` callbacks.
- **Result:** 12 tests pass, coverage 100% statements/lines/functions, lint clean → CI green.

## 2026-12-16 — useEffect cleanup for fetch: AbortController

- **Did:** Decided the stale-request cleanup strategy for search + per-item refetch effects.
- **Options considered:** Abort (`AbortController`) vs ignore-stale (boolean flag). Criteria: cancel the request vs ignore the response; prevent post-unmount / stale state updates; simplicity. Reading: `docs/hooks.md` → useEffect (react.dev cleanup).
- **Decision & justification:** `AbortController` — «если пользователь быстро введёт два города подряд или закроет страницу, первый запрос может прийти позже второго и перезаписать актуальный результат. AbortController в функции очистки useEffect отменяет устаревший запрос и защищает от обновления состояния после размонтирования».
- **Concepts explained:** Race condition (stale response overwrites newer); abort in cleanup; `AbortError` is intentional and must be caught/ignored (no false error, keep console clean).
- **TODO:** Implement API module (Open-Meteo geocode + weather, accept `AbortSignal`) + `App` search effect with `AbortController`; handle `AbortError` gracefully.

## 2026-12-16 — Open-Meteo API layer + weather-code mapping (student-authored)

- **Did:** Student wrote `src/api/weatherApi.ts` (geocode + forecast, typed responses, `AbortSignal`, `response.ok` checks, human-readable errors, location-not-found handling, units→temperature_unit) and `src/utils/weatherCode.ts` (WMO code→description map + fallback). Corrected API subdomains (`api.open-meteo.com`, `geocoding-api.open-meteo.com`) and a string typo.
- **Options considered:** API layer separated from React for testability/mocking (per fetch plan).
- **Decision & justification:** Pure async API functions accepting `AbortSignal`, returning domain types; two-step geocode→weather.
- **Concepts explained:** Open-Meteo endpoints/params; `AbortSignal` passed to `fetch`; WMO weather codes + fallback.
- **TODO:** `App` search effect with `AbortController` + result state; handle `AbortError`; `WeatherCard`/`Loader`/`ErrorMessage` UI.

## 2026-12-16 — Search fetch effect + weather display UI (student-authored)

- **Did:** Student implemented the `App` search effect (`AbortController` + cleanup, `AbortError` ignored, `requestId` re-trigger, loading/success/error state) and `WeatherCard`/`Loader`/`ErrorMessage` (a11y roles `status`/`alert`; `WeatherCard` `onSave`/`isSaved` for Feature 4). Reorganized `SearchBar`/`UnitsToggle` into `src/components/`.
- **Options considered:** Implements the `AbortController` cleanup decision; result state as separate `useState`; conditional render by status.
- **Decision & justification:** Effect keyed on `SearchRequest` (`requestId` increments to re-trigger); abort stale requests; ignore `AbortError` to keep console clean.
- **Concepts explained:** `useEffect` cleanup with `AbortController`; race-condition handling; `role=status`/`alert`; test colocation.
- **Result:** Data fetches in dev (verified). Coverage 37% — new code needs tests (Loader/ErrorMessage/weatherCode/WeatherCard quick wins, then weatherApi/App with mocking).
- **TODO:** Tests for new code (restore coverage ≥80%); SavedLocations collection UI; `useLocalStorage`; refetch; ErrorBoundary.

## 2026-12-17 — Network mocking: Vitest built-in mocks + quick-win tests

- **Did:** Decided the network-mocking approach; student wrote behavior tests for `Loader`, `ErrorMessage`, `weatherCode`, `WeatherCard` (incl. `rerender` for `isSaved`). Colocated component tests in `src/components/`.
- **Options considered:** Vitest built-in mocks (`vi.mock`/`vi.fn`) vs MSW. Criteria: scenario coverage, extra dependencies, complexity. Reading: `docs/README.md` → Testing strategy (Vitest / RTL).
- **Decision & justification:** Vitest built-in mocks — «встроенный Vitest закрывает все сценарии без лишних зависимостей».
- **Concepts explained:** `vi.fn` / `vi.mock`; behavior tests for presentational components; `rerender` for prop changes; `prefer-tag-over-role` (`<output>` implicit status).
- **TODO:** `weatherApi` tests (mock `fetch`) + `App` effect tests (mock API); restore coverage ≥80%.

## 2026-12-17 — weatherApi + App effect tests; coverage 98.76%

- **Did:** Student wrote `weatherApi.test.ts` (`vi.spyOn(globalThis,'fetch')`, chained `mockResolvedValueOnce`, success/not-found/error) and `App.test.tsx` search tests (`vi.mock` API module, `vi.mocked`, `findByRole` for success/error).
- **Decision & justification:** Implements the Vitest-mocks decision; behavior tests with mocked network (no real requests).
- **Result:** 26 tests pass; coverage 98.76% statements / 100% lines / 100% functions / 87.27% branches — all thresholds met.
- **TODO:** Remove unused `findByRole` import (lint error); commit + push. Then SavedLocations UI, `useLocalStorage`, refetch, ErrorBoundary.

## 2026-12-17 — Persistence: custom useLocalStorage hook

- **Did:** Decided to extract localStorage persistence into a reusable custom hook `useLocalStorage`.
- **Options considered:** Inline persistence in `App` vs custom hook. Criteria: reusability, testability, keeping `App` clean. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** Custom hook — «отдельный хук сохраняет App чистым, делает персистентность переиспользуемой и её будет легко покрыть изолированным тестом».
- **Concepts explained:** Custom-hook extraction triggers (reusability/testability); integrating `useLocalStorage` with the `useReducer` collection.
- **TODO:** Implement `useLocalStorage` + isolated test; integrate with `useReducer` collection; SavedLocations UI. ErrorBoundary design (fallback/recovery/logging/test-button) pending.

## 2026-12-17 — ErrorBoundary design + useLocalStorage/useReducer integration

- **Did:** Decided ErrorBoundary design and persistence integration. Student wrote `useLocalStorage` (generic, lazy init from localStorage, try/catch, auto-persist effect).
- **Options considered:** ErrorBoundary placement (root content in App) + fallback/recovery/logging/test-trigger; useLocalStorage + useReducer integration. Reading: `docs/README.md` → Error Boundary; `docs/hooks.md` → Custom Hooks.
- **Decision & justification:**
  - Integration: «источником правды в рантайме будет состояние locations из useReducer; useLocalStorage читает начальный массив при старте, а useEffect в App при каждом изменении locations синхронизирует его обратно».
  - ErrorBoundary: wrap root content; `getDerivedStateFromError` → `hasError` → fallback "Something went wrong" (no tech details); "Try again" resets `hasError`; `console.error` in `componentDidCatch`; `ErrorTrigger` component throws on render after click.
- **Concepts explained:** `getDerivedStateFromError` vs `componentDidCatch`; throw-on-render (not in handler) for boundary; hooks can't catch render errors → class component.
- **TODO:** Implement SavedLocations + wire reducer/persistence/ErrorBoundary; `useLocalStorage` isolated test; ErrorTrigger + boundary test.

## 2026-12-17 — Saved-locations collection wired (student-authored)

- **Did:** Student wired the collection in `App`: `useReducer` + `useLocalStorage` init + persistence effect; `normalizeInitialLocation` (loading→idle on boot); Save/Remove/Refresh handlers; extracted search into `useLocationSearch`; built `SavedLocations` (list) + `SavedLocationItem` (per-item refetch effect with `AbortController`, per-location units).
- **Options considered:** Implements the useReducer + useLocalStorage + AbortController decisions; source of truth = reducer state, localStorage = persistence mirror.
- **Decision & justification:** Reducer is runtime source of truth; `useLocalStorage` reads initial value + `App` effect syncs back; per-item refetch via effect keyed on status.
- **Concepts explained:** `useReducer` lazy init (3rd arg); normalizing stale loading state; `useCallback` for stable effect-dep callbacks; custom-hook extraction (`useLocationSearch`).
- **Result:** Build/lint pass (1 max-lines warning on `SavedLocationItem`); 26 tests pass; coverage ~78% (student prioritizing completion; tests for learning). Test pool set to vmThreads + fileParallelism:false for reliable Windows runs.
- **TODO:** Extract refetch into `useLocationRefresh` hook (fix lint warning); ErrorBoundary + ErrorTrigger; tests for new code; PR + deploy link.

## 2026-12-17 — Refetch hook extraction + ErrorBoundary (Feature 7 complete)

- **Did:** Student extracted per-item refetch into `useLocationRefresh` (refactor; `SavedLocationItem` now 41 lines, lint warning gone). Implemented `ErrorBoundary` (class: `getDerivedStateFromError` → `hasError`, `componentDidCatch` → `console.error`, `role=alert` fallback + "Try again" reset) and `ErrorTrigger` (throw-on-render via state); wrapped `App` content.
- **Decision & justification:** Implements the ErrorBoundary design decision (root wrap, fallback/recovery/logging/test-trigger). Refetch extraction per the custom-hook pattern.
- **Concepts explained:** Throw-on-render vs handler; boundary remounts children on reset (ErrorTrigger recovers); `refactor` vs `feat` commit.
- **Result:** lint/build/26 tests green. **All 8 features implemented.**
- **TODO:** CSS styles (plain CSS, no libraries); optional ErrorBoundary/new-code tests; PR + deploy link.

## 2026-12-17 — Basic CSS styling

- **Did:** Student added `src/style.css` (plain CSS: reset, system font, centered card layout, form/inputs/buttons, disabled state, alert color) and imported it.
- **Decision & justification:** Plain CSS per task (no component libraries); free-form visual design.
- **Result:** format/lint/build/26 tests green; CSS bundled.
- **TODO:** Push + open PR into `functional-components` + add live deploy link; optional additional tests.
