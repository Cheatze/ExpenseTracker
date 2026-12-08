# AGENTS.md

## Goal
Single-page Expense Tracker (Vue 3 + Vite + TS): CRUD expenses, category filter, date/cost sort, dashboard summary, validation, localStorage persistence. No backend.

## Rules
Composition API only (`<script setup lang="ts">`); TS for all logic; no `any`, no `as`; `ref()` primitives, `reactive()` objects; scoped CSS; folders `src/components`, `src/composables`, `src/types`; props down/events up; mark tasks.md done only after approval; verify with `npm run build`.

## Data Model (`Expense`)
| Field | Type | Rules |
|---|---|---|
| id | string | `crypto.randomUUID()` |
| description | string | required, trimmed 1-100 chars |
| amount | number | required, >0, ≤1,000,000, max 2 decimals |
| category | Category | required enum |
| date | string | required `DD-MM-YYYY` |

## TypeScript Types (`src/types/expense.ts`)
```ts
enum Category { Food='Food', Transport='Transport', Entertainment='Entertainment', Other='Other' }
enum SortField { Date='date', Amount='amount' }
enum SortOrder { Asc='asc', Desc='desc' }
interface Expense { id: string; description: string; amount: number; category: Category; date: string }
interface ExpenseFilters { category: Category | 'All'; sortField: SortField; sortOrder: SortOrder }
```

## Components & Composables
| File | Responsibility |
|---|---|
| App.vue | Root state, layout, wires children |
| ExpenseForm.vue | Create/edit, emits `save`/`cancel` |
| ExpenseList.vue | List + empty state, emits `edit`/`delete` |
| ExpenseItem.vue | Single row, emits `edit`/`delete` |
| ExpenseFilters.vue | Category filter + sort, emits update |
| DashboardSummary.vue | Total + per-category breakdown |
| composables/useExpenses.ts | CRUD, filter/sort computeds, totals |
| composables/useLocalStorage.ts | Safe load/save (try/catch) |

## Validation
description required/trimmed 1-100; amount required finite >0 ≤1,000,000 max 2 decimals; category valid enum; date required valid `DD-MM-YYYY`; validate on submit + blur, block save, inline errors.

## Edge Cases
No expenses → empty state, total/breakdown 0. No filter match → distinct "no matches" message. localStorage missing/corrupt/quota/blocked → try/catch, fallback `[]`, warn, keep app usable. Negative/zero/NaN/Infinity amount rejected. Edit/delete unknown id → no-op guard. Invalid stored records discarded on load.

## UX Rules
Add/Save disabled while invalid. Delete needs confirmation. Inline errors with `aria-invalid`; focus first invalid field. Defaults: category `All`, sort date `desc`. Amount as currency 2 decimals. Edit prefills; Cancel resets; empty state has "Add expense" CTA. Responsive + keyboard accessible. Commands: `npm run dev`, `npm run build`.
