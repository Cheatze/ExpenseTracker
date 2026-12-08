# Tasks — Expense Tracker

Build plan for the Vue 3 + Vite + TS single-page Expense Tracker described in `AGENTS.md`.
Each task is small (1–4 h) and independently verifiable. Check a box only after approval and `npm run build` passes.

Conventions: `<script setup lang="ts">`, no `any`, no `as`, `ref()` for primitives, `reactive()` for objects, scoped CSS, props down / events up.

---

## Phase 0 — Project Setup & Scaffolding

- [x] **0.1 Remove scaffold demo.** Delete `src/components/HelloWorld.vue`, unused `src/assets/*` imports, and demo markup in `App.vue`; leave a minimal `<script setup lang="ts">` shell.
  - _Test:_ `npm run build` succeeds; page renders empty shell with no console errors.
- [x] **0.2 Create folder structure.** Add `src/types/`, `src/composables/`, keep `src/components/`.
  - _Test:_ folders exist and are tracked by the compiler.
- [x] **0.3 Establish global base styles.** In `src/style.css`, set box-sizing reset, font stack, CSS variables (colors, spacing, radius), and full-height root layout.
  - _Test:_ app fills viewport; variables referenced successfully in a sample scoped style.
- [x] **0.4 Configure TS strictness.** Confirm `tsconfig.app.json` has `strict: true` and no loosening flags.
  - _Test:_ `npm run build` passes with strict mode.
- [x] **0.5 Add app shell layout in `App.vue`.** Header (title), main content region, responsive container.
  - _Test:_ layout renders responsively at 375px and 1280px widths.

## Phase 1 — Types & Utilities

- [x] **1.1 Create `src/types/expense.ts`.** Add `Category`, `SortField`, `SortOrder` enums and `Expense`, `ExpenseFilters` interfaces exactly per spec.
  - _Test:_ `npm run build` compiles; importing types in a scratch file type-checks.
- [x] **1.2 Add `src/types/index.ts` re-export.** Re-export all types for clean imports.
  - _Test:_ importing from `src/types` resolves.
- [x] **1.3 Build date utilities.** In `src/composables/date.ts`: `parseDMY(value)` → valid `Date | null`, `formatDMY(date)` → `DD-MM-YYYY`, and `isValidDMY(value)`.
  - _Test:_ unit-check (console/manual) that `31-12-2026` parses, `31-02-2026` and `2026-12-31` are rejected.
- [x] **1.4 Build currency formatting helper.** In `src/composables/format.ts`: `formatCurrency(amount)` → 2-decimal localized currency string.
  - _Test:_ `1234.5` renders `1,234.50` (locale-appropriate) with 2 decimals.
- [x] **1.5 Build validation helpers.** In `src/composables/validation.ts`: `validateDescription`, `validateAmount`, `validateCategory`, `validateDate` returning `{ valid: boolean; message?: string }`.
  - _Test:_ each helper rejects required/out-of-range/format cases and accepts valid input; amount rejects `0`, negative, `NaN`, `Infinity`, `>1,000,000`, `>2` decimals.

## Phase 2 — Data Layer

> Decisions: storage key `expense-tracker:expenses`; invalid stored records are dropped one-by-one, valid ones kept; filters narrow the list only — the dashboard total and category breakdown always reflect the full dataset, with the active category shown beside the Summary heading.

- [x] **2.1 Implement `composables/useLocalStorage.ts`.** Generic `load<T>(key, fallback, isValid)` / `save<T>(key, value)` wrapped in try/catch; warn on failure; return fallback on corrupt/missing/blocked/quota errors. `load` takes a type guard so stored data is validated without `as`.
  - _Test:_ corrupt JSON returns fallback; throwing `localStorage` (simulated) does not crash; save failure is caught.
- [x] **2.2 Add record validator for stored expenses.** In `composables/validation.ts`: `isValidExpense(value)` checking shape, enum membership, valid `DD-MM-YYYY` date, amount bounds; plus `isRecord`/`isUnknownArray` guards.
  - _Test:_ malformed/legacy records are identified; valid records pass.
- [x] **2.3 Implement `composables/useExpenses.ts` core state.** `ref` list loaded from `useLocalStorage`, persisting on every mutation; invalid stored records dropped individually with a warning.
  - _Test:_ seeded valid records load; invalid records dropped; storage key updated after mutation.
- [x] **2.4 Implement CRUD methods.** `addExpense`, `updateExpense(id, data)`, `deleteExpense(id)` returning `boolean` for update/delete; unknown-id calls are no-op guarded; `id` via `crypto.randomUUID()`; descriptions stored trimmed.
  - _Test:_ add/update/delete work; delete/update with unknown id leaves state unchanged.
- [x] **2.5 Implement filter & sort computeds.** `filteredExpenses` honoring `filters.category` (`All` = all) and `sortField`/`sortOrder`; stable, non-mutating, `id` tiebreak.
  - _Test:_ category filter narrows list; date and amount sort both directions order correctly.
- [x] **2.6 Implement totals computeds.** `total` (sum) and `categoryTotals` (per-category breakdown) derived from the full dataset (see decision above), rounded to cents.
  - _Test:_ empty list → `0` totals; breakdown sums equal total.
- [x] **2.7 Add `filters` state + defaults.** `reactive` filters defaulting to category `All`, sort field `date`, order `desc`; expose `setCategory`/`setSort`.
  - _Test:_ initial computed order is newest-first; updating filters re-derives list.

## Phase 3 — Expense Form

> Decisions: `save` emits `{ id: string | null, expense: Omit<Expense, 'id'> }`; category starts blank with a disabled placeholder; submit stays disabled while invalid and the submit guard remains as a defensive path (blur errors explain the disabled state).

- [x] **3.1 Scaffold `components/ExpenseForm.vue`.** `reactive` string form model, props (`editingExpense?`), typed `save`/`cancel` emits; empty default state.
  - _Test:_ renders with empty fields; no console errors.
- [x] **3.2 Build form fields + markup.** Description text, amount number input (string-backed, `step="0.01"`), category `<select>` with disabled placeholder, date `<input type="date">` (native datepicker; converts to/from the stored `DD-MM-YYYY`), Add/Save + Cancel buttons.
  - _Test:_ all fields present and keyboard focusable; labels associated.
- [x] **3.3 Wire validation on submit.** Run all validators, block save when invalid, show inline errors with `aria-invalid`, focus first invalid field; valid submit emits trimmed/normalized payload.
  - _Test:_ invalid submit shows errors, focuses first invalid, emits nothing; valid submit emits `save` with trimmed/normalized payload.
- [x] **3.4 Wire validation on blur.** Validate individual field on blur and show/clear its inline error.
  - _Test:_ blurring empty description shows error; correcting + blur clears it.
- [x] **3.5 Disable Add/Save while invalid.** Compute form validity from the shared validators; disable submit button when invalid.
  - _Test:_ button disabled on invalid form, enabled when all fields valid.
- [x] **3.6 Support edit prefill.** When `editingExpense` prop present, populate fields (amount `toFixed(2)`); button label "Save"; on submit emit `save` including id.
  - _Test:_ passing an expense prefills all fields and updates (not duplicates) on save.
- [x] **3.7 Support Cancel reset.** Emit `cancel` and reset to empty default state; prop going null resets too.
  - _Test:_ cancel clears form and returns to add mode.

## Phase 4 — List & Items

> Decisions: `ExpenseList` takes `expenses` (filtered/sorted) plus `totalCount` (unfiltered count) to tell "empty" from "no matches"; `edit` carries the full `Expense`; delete uses an inline two-step confirm (no browser dialogs), focus moves to Cancel, Escape cancels.

- [x] **4.1 Scaffold `components/ExpenseItem.vue`.** Props: `expense`; render description, currency-formatted amount, category, date; emits `edit: [Expense]`/`delete: [id]` with description-qualified `aria-label`s.
  - _Test:_ row renders all fields correctly; buttons emit correct event.
- [x] **4.2 Scaffold `components/ExpenseList.vue`.** Props: `expenses` + `totalCount`; render `ExpenseItem` per entry inside one `<ul>`; relay `edit`/`delete`.
  - _Test:_ multiple expenses render in given order; events bubble to parent.
- [x] **4.3 Add empty state.** When `totalCount === 0`, show message + "Add expense" CTA emitting `add`.
  - _Test:_ empty list shows CTA; CTA triggers form.
- [x] **4.4 Add "no matches" state.** Distinct message when `expenses` is empty but `totalCount > 0`; no Add CTA.
  - _Test:_ non-matching filter shows "no matches", not the empty state.
- [x] **4.5 Add delete confirmation.** Inline two-step confirm in `ExpenseItem`: prompt + Delete/Cancel, Cancel focused, Escape cancels, only confirm emits `delete`.
  - _Test:_ cancelling confirm keeps item; confirming deletes it.

## Phase 5 — Filters

> Decisions: prop-driven via `filters` with two events, `update:category: [Category | 'All']` and `update:sort: [{ field, order }]`, mapping onto `setCategory`/`setSort`; sort direction is its own `<select>`; selects use computed getter/setter `v-model` so no DOM value narrowing is needed.

- [x] **5.1 Scaffold `components/ExpenseFilters.vue`.** Props: current `filters`; emits `update:category` / `update:sort`.
  - _Test:_ controls render with current values; changes emit updates.
- [x] **5.2 Build category filter control.** `<select>` of `All` + enum categories, initial value from prop.
  - _Test:_ selecting a category emits update; `All` restores full list.
- [x] **5.3 Build sort controls.** Sort field (date/amount) + order (asc/desc) selects, each emitting the combined `{ field, order }`.
  - _Test:_ changing field/order emits update and re-sorts list.
- [x] **5.4 Accessibility for filters.** Visible labels with `for`/`id`, section heading + `aria-labelledby`, native keyboard-operable selects, focus-visible styles.
  - _Test:_ all controls reachable and operable via keyboard; labels announced.

## Phase 6 — Dashboard Summary

> Decisions: total row + responsive tile grid; breakdown is a `<dl>` in fixed enum order (Food, Transport, Entertainment, Other); optional `activeCategory` prop shows a "Category: X" caption so filtered totals are explicit.

- [x] **6.1 Scaffold `components/DashboardSummary.vue`.** Props: `total`, `categoryTotals`, optional `activeCategory` (default `All`).
  - _Test:_ renders total and breakdown; no console errors.
- [x] **6.2 Render total as currency.** Total uses `formatCurrency` with tabular numerals; `0` renders as `0,00`.
  - _Test:_ total displays 2-decimal currency; `0` on empty.
- [x] **6.3 Render per-category breakdown.** `<dl>` tile grid with all four categories including zeros; sums equal the total.
  - _Test:_ breakdown values sum to total; empty state shows zeros.

## Phase 7 — App Integration

> Decisions: `App.vue` renders a stacked column (summary → form → filters → list); `ExpenseForm` exposes `reveal()` (reduced-motion-aware scroll + focus description) for edit/empty-state CTA; delete confirmation stays inside `ExpenseItem`, so App's delete handler runs after confirmation.

- [x] **7.1 Wire `useExpenses` into `App.vue`.** Destructure list, filters, computeds and CRUD; children get derived values/props only.
  - _Test:_ app loads persisted data on refresh.
- [x] **7.2 Wire form create/edit flow.** `save` branches on `id` (add vs update) and clears editing; `cancel` clears editing; form resets itself.
  - _Test:_ create adds a row; edit updates existing; cancel leaves data unchanged.
- [x] **7.3 Wire list edit/delete flow.** Edit sets `editingExpense` + calls `reveal()`; empty-state CTA clears editing + reveals; delete clears editing when matching, then calls the composable (confirmation already happened in the item).
  - _Test:_ edit prefills form; delete removes row and persists.
- [x] **7.4 Wire filters.** `update:category` → `setCategory`; `update:sort` → `setSort`.
  - _Test:_ filter/sort changes update list and summary live.
- [x] **7.5 Wire dashboard.** Pass `total`, `categoryTotals`, and `filters.category` as `active-category`.
  - _Test:_ summary reflects add/edit/delete/filter changes immediately.

## Phase 8 — Edge Cases & Polish

- [ ] **8.1 Verify persistence edge cases.** Test missing/corrupt/quota/blocked localStorage paths end-to-end.
  - _Test:_ app remains usable; fallback `[]`; warning logged; no unhandled errors.
- [ ] **8.2 Verify invalid stored records discarded.** Seed bad records alongside good; confirm only valid remain after reload.
  - _Test:_ invalid records absent post-load; valid retained.
- [ ] **8.3 Verify numeric edge cases.** Reject negative/zero/NaN/Infinity/>1,000,000/>2-decimals amounts in UI.
  - _Test:_ each invalid amount blocked with inline error; valid amount saves.
- [ ] **8.4 Verify date edge cases.** Reject invalid/impossible/`YYYY-MM-DD` dates; accept valid `DD-MM-YYYY`.
  - _Test:_ invalid dates blocked; valid date saves and displays.
- [ ] **8.5 Responsive layout pass.** Tune form/list/summary for mobile→desktop.
  - _Test:_ usable at 375px, 768px, 1280px; no horizontal scroll.
- [ ] **8.6 Accessibility pass.** Keyboard navigation, focus order, `aria-invalid`, focus-first-invalid, semantic landmarks.
  - _Test:_ full CRUD flow operable via keyboard; screen-reader labels present.
- [ ] **8.7 Visual polish.** Consistent spacing, hover/focus/active states, disabled styles, empty/no-match styling.
  - _Test:_ states visually distinct and consistent.

## Phase 9 — Final Verification

- [ ] **9.1 Full manual regression.** Run `npm run dev`; exercise create/edit/delete/filter/sort/summary/persistence.
  - _Test:_ all acceptance criteria from `AGENTS.md` pass.
- [ ] **9.2 Production build.** Run `npm run build`; fix any type/lint errors.
  - _Test:_ build completes clean with strict TS.
- [ ] **9.3 Update README.** Document run commands and features.
  - _Test:_ README accurate and complete.
