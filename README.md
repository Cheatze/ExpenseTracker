# Expense Tracker

A single-page expense tracker built with Vue 3, Vite and TypeScript. Create,
edit and delete expenses, filter and sort them, and watch the dashboard update
live. Data is kept in the browser's `localStorage` — there is no backend.

## Features

- Add, edit and delete expenses with inline validation and a two-step delete
  confirmation.
- Filter by category and sort by date or cost, ascending or descending.
- Dashboard with the total and a per-category breakdown (Food, Transport,
  Entertainment, Other). Totals always reflect the full dataset — filtering
  only narrows the list, and the active category is shown next to the heading.
- Distinct empty ("No expenses yet" with a call to action) and no-match states.
- Amounts formatted as EUR with two decimals; dates stored as `DD-MM-YYYY`
  and entered through a native date picker.
- Responsive layout and keyboard-accessible controls.

## Commands

```bash
npm install      # install dependencies
npm run dev      # start the dev server
npm run build    # type-check with vue-tsc and build for production
npm run preview  # preview the production build
```

## Data model

| Field         | Type   | Rules                                                    |
| ------------- | ------ | -------------------------------------------------------- |
| `id`          | string | `crypto.randomUUID()`                                    |
| `description` | string | required, trimmed, 1–100 characters                      |
| `amount`      | number | required, > 0, ≤ 1,000,000, at most 2 decimal places     |
| `category`    | enum   | `Food` \| `Transport` \| `Entertainment` \| `Other`      |
| `date`        | string | required, valid `DD-MM-YYYY`                             |

The form labels `amount` as **Cost**. Validation runs on submit and blur;
invalid input blocks saving and shows an inline, screen-reader-friendly error.

## Persistence

Expenses are stored under the key `expense-tracker:expenses`.

- Missing, corrupt or blocked storage falls back to an empty list and logs a
  warning.
- Stored records are validated individually: invalid entries are dropped while
  valid ones are kept.
- Failed writes (for example a quota error) are caught, so the app stays usable
  in memory for the rest of the session.

## Project structure

```
src/
  App.vue            page layout and wiring
  components/        ExpenseForm, ExpenseFilters, ExpenseList, ExpenseItem,
                     DashboardSummary
  composables/       useExpenses (CRUD, filter, sort, totals),
                     useLocalStorage, validation, date, format
  types/             Category / Sort enums and Expense / ExpenseFilters types
```

Filter defaults are `All` / date / descending. The form resets after saving or
cancelling, and editing prefills it from the selected row.
