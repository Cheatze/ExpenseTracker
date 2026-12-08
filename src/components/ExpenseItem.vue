<script setup lang="ts">
import { nextTick, ref } from 'vue'
import type { Expense } from '../types'
import { formatCurrency } from '../composables/format'

const props = defineProps<{
  expense: Expense
}>()

const emit = defineEmits<{
  edit: [expense: Expense]
  delete: [id: string]
}>()

const confirmingDelete = ref(false)
const cancelButton = ref<HTMLButtonElement | null>(null)

async function startConfirm(): Promise<void> {
  confirmingDelete.value = true
  await nextTick()
  cancelButton.value?.focus()
}

function cancelConfirm(): void {
  confirmingDelete.value = false
}

function confirmDelete(): void {
  confirmingDelete.value = false
  emit('delete', props.expense.id)
}

function requestEdit(): void {
  emit('edit', props.expense)
}
</script>

<template>
  <li class="expense-item" @keydown.esc="cancelConfirm">
    <div class="item-main">
      <p class="item-description" :title="expense.description">
        {{ expense.description }}
      </p>
      <p class="item-meta">
        <span class="item-category">{{ expense.category }}</span>
        <span class="item-date">{{ expense.date }}</span>
      </p>
    </div>

    <p class="item-amount">{{ formatCurrency(expense.amount) }}</p>

    <div class="item-actions">
      <template v-if="confirmingDelete">
        <span class="confirm-text" aria-live="polite">
          Delete this expense?
        </span>
        <button
          type="button"
          class="button button--danger"
          :aria-label="`Delete expense: ${expense.description}`"
          @click="confirmDelete"
        >
          Delete
        </button>
        <button
          ref="cancelButton"
          type="button"
          class="button button--ghost"
          :aria-label="`Cancel delete of ${expense.description}`"
          @click="cancelConfirm"
        >
          Cancel
        </button>
      </template>
      <template v-else>
        <button
          type="button"
          class="button button--ghost"
          :aria-label="`Edit expense: ${expense.description}`"
          @click="requestEdit"
        >
          Edit
        </button>
        <button
          type="button"
          class="button button--ghost button--destructive"
          :aria-label="`Delete expense: ${expense.description}`"
          @click="startConfirm"
        >
          Delete
        </button>
      </template>
    </div>
  </li>
</template>

<style scoped>
.expense-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--space-3) var(--space-4);
  padding: var(--space-3) var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.item-main {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.item-description {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.item-category {
  padding: 0 var(--space-2);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 999px;
}

.item-amount {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  white-space: nowrap;
}

.item-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

.confirm-text {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.button {
  padding: var(--space-1) var(--space-3);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.button:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.button--ghost {
  color: var(--color-text);
  background: transparent;
  border: 1px solid var(--color-border);
}

.button--ghost:hover {
  background: var(--color-bg);
}

.button--ghost:active {
  background: var(--color-border);
}

.button--destructive {
  color: var(--color-danger);
}

.button--danger {
  color: var(--color-accent-contrast);
  background: var(--color-danger);
  border: 1px solid var(--color-danger);
}

.button--danger:hover {
  background: var(--color-danger-hover);
  border-color: var(--color-danger-hover);
}

.button--danger:active {
  box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.2);
}

@media (max-width: 600px) {
  .expense-item {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .item-actions {
    grid-column: 1 / -1;
    justify-content: flex-start;
  }
}
</style>
