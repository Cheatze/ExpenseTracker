<script setup lang="ts">
import ExpenseItem from './ExpenseItem.vue'
import type { Expense } from '../types'

defineProps<{
  expenses: Expense[]
  totalCount: number
}>()

const emit = defineEmits<{
  edit: [expense: Expense]
  delete: [id: string]
  add: []
}>()
</script>

<template>
  <section class="expense-list" aria-labelledby="expense-list-title">
    <h2 id="expense-list-title" class="list-title">Expenses</h2>

    <div v-if="totalCount === 0" class="list-state">
      <p class="state-message">No expenses yet.</p>
      <button
        type="button"
        class="button button--primary"
        @click="emit('add')"
      >
        Add expense
      </button>
    </div>

    <div v-else-if="expenses.length === 0" class="list-state">
      <p class="state-message">No expenses match your filters.</p>
    </div>

    <ul v-else class="list">
      <ExpenseItem
        v-for="expense in expenses"
        :key="expense.id"
        :expense="expense"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
      />
    </ul>
  </section>
</template>

<style scoped>
.expense-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.list-title {
  font-size: 1.15rem;
  font-weight: 600;
}

.list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: 0;
  margin: 0;
  list-style: none;
}

.list-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-6) var(--space-4);
  text-align: center;
  background: var(--color-surface);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
}

.state-message {
  color: var(--color-text-muted);
}

.button {
  padding: var(--space-2) var(--space-4);
  font: inherit;
  font-weight: 500;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.button:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.button--primary {
  color: var(--color-accent-contrast);
  background: var(--color-accent);
  border: 1px solid var(--color-accent);
}

.button--primary:hover {
  background: var(--color-accent-hover);
  border-color: var(--color-accent-hover);
}

.button--primary:active {
  box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.2);
}
</style>
