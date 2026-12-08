<script setup lang="ts">
import { ref } from 'vue'
import DashboardSummary from './components/DashboardSummary.vue'
import ExpenseFilters from './components/ExpenseFilters.vue'
import ExpenseForm from './components/ExpenseForm.vue'
import ExpenseList from './components/ExpenseList.vue'
import { useExpenses } from './composables/useExpenses'
import type {
  Expense,
  ExpenseFormSubmission,
  SortField,
  SortOrder,
} from './types'

const {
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
} = useExpenses()

const editingExpense = ref<Expense | null>(null)
const formComponent = ref<InstanceType<typeof ExpenseForm> | null>(null)

function revealForm(): void {
  formComponent.value?.reveal()
}

function handleSave(submission: ExpenseFormSubmission): void {
  if (submission.id === null) {
    addExpense(submission.expense)
  } else {
    updateExpense(submission.id, submission.expense)
  }
  editingExpense.value = null
}

function handleCancel(): void {
  editingExpense.value = null
}

function handleEdit(expense: Expense): void {
  editingExpense.value = expense
  revealForm()
}

function handleDelete(id: string): void {
  if (editingExpense.value?.id === id) {
    editingExpense.value = null
  }
  deleteExpense(id)
}

function handleSort(sort: { field: SortField; order: SortOrder }): void {
  setSort(sort.field, sort.order)
}

function handleAddRequest(): void {
  editingExpense.value = null
  revealForm()
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1 class="app-title">Expense Tracker</h1>
    </header>

    <main class="app-main">
      <DashboardSummary
        :total="total"
        :category-totals="categoryTotals"
        :active-category="filters.category"
      />

      <ExpenseForm
        ref="formComponent"
        :editing-expense="editingExpense"
        @save="handleSave"
        @cancel="handleCancel"
      />

      <ExpenseFilters
        :filters="filters"
        @update:category="setCategory"
        @update:sort="handleSort"
      />

      <ExpenseList
        :expenses="filteredExpenses"
        :total-count="expenses.length"
        @edit="handleEdit"
        @delete="handleDelete"
        @add="handleAddRequest"
      />
    </main>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: var(--space-5) var(--space-4);
  gap: var(--space-5);
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.app-title {
  font-size: 1.75rem;
  font-weight: 600;
  color: var(--color-text);
}

.app-main {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  flex: 1;
}

@media (max-width: 600px) {
  .app {
    padding: var(--space-4) var(--space-3);
  }

  .app-title {
    font-size: 1.4rem;
  }
}
</style>
