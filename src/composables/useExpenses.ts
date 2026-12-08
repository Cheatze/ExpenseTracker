import { computed, reactive, ref } from 'vue'
import { SortField, SortOrder } from '../types'
import type { Category, Expense, ExpenseFilters } from '../types'
import { parseDMY } from './date'
import { EXPENSES_STORAGE_KEY, load, save } from './useLocalStorage'
import { isValidExpense, isUnknownArray } from './validation'

const storedExpenses = load(EXPENSES_STORAGE_KEY, [], isUnknownArray)
const validExpenses = storedExpenses.filter(isValidExpense)
if (validExpenses.length !== storedExpenses.length) {
  console.warn(
    `Discarded ${storedExpenses.length - validExpenses.length} invalid stored expense(s).`,
  )
}

const expenses = ref<Expense[]>(validExpenses)

const filters = reactive<ExpenseFilters>({
  category: 'All',
  sortField: SortField.Date,
  sortOrder: SortOrder.Desc,
})

function persist(): void {
  save(EXPENSES_STORAGE_KEY, expenses.value)
}

function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100
}

function compareExpenses(a: Expense, b: Expense): number {
  const direction = filters.sortOrder === SortOrder.Asc ? 1 : -1

  if (filters.sortField === SortField.Amount) {
    const difference = a.amount - b.amount
    if (difference !== 0) {
      return difference * direction
    }
    return a.id.localeCompare(b.id)
  }

  const aTime = parseDMY(a.date)?.getTime() ?? 0
  const bTime = parseDMY(b.date)?.getTime() ?? 0
  if (aTime !== bTime) {
    return (aTime - bTime) * direction
  }
  return a.id.localeCompare(b.id)
}

const filteredExpenses = computed<Expense[]>(() => {
  const matching =
    filters.category === 'All'
      ? expenses.value
      : expenses.value.filter((expense) => expense.category === filters.category)

  return [...matching].sort(compareExpenses)
})

// Totals always reflect the full dataset: filtering narrows the list only,
// so the other categories' totals stay visible.
const total = computed<number>(() =>
  roundToCents(
    expenses.value.reduce((sum, expense) => sum + expense.amount, 0),
  ),
)

const categoryTotals = computed<Record<Category, number>>(() => {
  const totals: Record<Category, number> = {
    Food: 0,
    Transport: 0,
    Entertainment: 0,
    Other: 0,
  }

  for (const expense of expenses.value) {
    totals[expense.category] = roundToCents(
      totals[expense.category] + expense.amount,
    )
  }

  return totals
})

function buildExpense(input: Omit<Expense, 'id'>, id: string): Expense {
  return {
    id,
    description: input.description.trim(),
    amount: input.amount,
    category: input.category,
    date: input.date,
  }
}

function addExpense(input: Omit<Expense, 'id'>): Expense {
  const expense = buildExpense(input, crypto.randomUUID())
  expenses.value = [...expenses.value, expense]
  persist()
  return expense
}

function updateExpense(id: string, input: Omit<Expense, 'id'>): boolean {
  const exists = expenses.value.some((expense) => expense.id === id)
  if (!exists) {
    return false
  }

  const updated = buildExpense(input, id)
  expenses.value = expenses.value.map((expense) =>
    expense.id === id ? updated : expense,
  )
  persist()
  return true
}

function deleteExpense(id: string): boolean {
  const exists = expenses.value.some((expense) => expense.id === id)
  if (!exists) {
    return false
  }

  expenses.value = expenses.value.filter((expense) => expense.id !== id)
  persist()
  return true
}

function setCategory(category: Category | 'All'): void {
  filters.category = category
}

function setSort(sortField: SortField, sortOrder: SortOrder): void {
  filters.sortField = sortField
  filters.sortOrder = sortOrder
}

export function useExpenses() {
  return {
    expenses,
    filters,
    filteredExpenses,
    total,
    categoryTotals,
    addExpense,
    updateExpense,
    deleteExpense,
    setCategory,
    setSort,
  }
}
