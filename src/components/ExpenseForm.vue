<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { Category } from '../types'
import type { Expense, ExpenseFormSubmission } from '../types'
import type { ValidationResult } from '../composables/validation'
import {
  validateAmount,
  validateCategory,
  validateDate,
  validateDescription,
} from '../composables/validation'
import { fromISODate, toISODate } from '../composables/date'

const props = defineProps<{
  editingExpense?: Expense | null
}>()

const emit = defineEmits<{
  save: [submission: ExpenseFormSubmission]
  cancel: []
}>()

type FieldName = 'description' | 'amount' | 'category' | 'date'

interface FormModel {
  description: string
  amount: string
  category: Category | ''
  date: string
}

const FIELD_ORDER: FieldName[] = ['description', 'amount', 'category', 'date']

const categoryOptions: Category[] = Object.values(Category)

const isEditing = computed<boolean>(() => props.editingExpense != null)

const form = reactive<FormModel>({
  description: '',
  amount: '',
  category: '',
  date: '',
})

const touched = reactive<Record<FieldName, boolean>>({
  description: false,
  amount: false,
  category: false,
  date: false,
})

const dateValue = computed<string>({
  get: () => toISODate(form.date),
  set: (value) => {
    form.date = fromISODate(value)
  },
})

const fieldErrors = computed<Record<FieldName, ValidationResult>>(() => ({
  description: validateDescription(form.description),
  amount: validateAmount(form.amount),
  category: validateCategory(form.category),
  date: validateDate(form.date),
}))

const isValid = computed<boolean>(() =>
  FIELD_ORDER.every((field) => fieldErrors.value[field].valid),
)

const descriptionInput = ref<HTMLInputElement | null>(null)
const amountInput = ref<HTMLInputElement | null>(null)
const categorySelect = ref<HTMLSelectElement | null>(null)
const dateInput = ref<HTMLInputElement | null>(null)
const rootSection = ref<HTMLElement | null>(null)

function resetForm(): void {
  form.description = ''
  form.amount = ''
  form.category = ''
  form.date = ''
}

function resetTouched(): void {
  for (const field of FIELD_ORDER) {
    touched[field] = false
  }
}

function showError(field: FieldName): boolean {
  return touched[field] && !fieldErrors.value[field].valid
}

function errorMessage(field: FieldName): string {
  return fieldErrors.value[field].message ?? ''
}

function handleBlur(field: FieldName): void {
  touched[field] = true
}

function handleAmountInput(event: Event): void {
  const target = event.target
  if (!(target instanceof HTMLInputElement)) {
    return
  }
  form.amount = target.value
}

function handleEnterKey(event: KeyboardEvent): void {
  const target = event.target
  if (
    target instanceof HTMLSelectElement ||
    target instanceof HTMLButtonElement
  ) {
    return
  }
  if (isValid.value) {
    return
  }
  handleSubmit()
}

function focusField(field: FieldName): void {
  if (field === 'description') {
    descriptionInput.value?.focus()
  } else if (field === 'amount') {
    amountInput.value?.focus()
  } else if (field === 'category') {
    categorySelect.value?.focus()
  } else {
    dateInput.value?.focus()
  }
}

function handleSubmit(): void {
  for (const field of FIELD_ORDER) {
    touched[field] = true
  }

  const firstInvalid = FIELD_ORDER.find(
    (field) => !fieldErrors.value[field].valid,
  )
  if (firstInvalid !== undefined) {
    focusField(firstInvalid)
    return
  }

  const category = categoryOptions.find((option) => option === form.category)
  if (category === undefined) {
    focusField('category')
    return
  }

  emit('save', {
    id: props.editingExpense?.id ?? null,
    expense: {
      description: form.description.trim(),
      amount: Number(form.amount.trim()),
      category,
      date: form.date.trim(),
    },
  })
}

function handleCancel(): void {
  resetForm()
  resetTouched()
  emit('cancel')
}

function reveal(): void {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  rootSection.value?.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  })
  descriptionInput.value?.focus({ preventScroll: true })
}

defineExpose({ reveal })

watch(
  () => props.editingExpense,
  (expense) => {
    if (expense != null) {
      form.description = expense.description
      form.amount = expense.amount.toFixed(2)
      form.category = expense.category
      form.date = expense.date
    } else {
      resetForm()
    }
    resetTouched()
  },
  { immediate: true },
)
</script>

<template>
  <section ref="rootSection" class="expense-form" aria-labelledby="expense-form-title">
    <h2 id="expense-form-title" class="form-title">
      {{ isEditing ? 'Edit expense' : 'Add expense' }}
    </h2>

    <form
      class="form"
      novalidate
      @submit.prevent="handleSubmit"
      @keydown.enter="handleEnterKey"
    >
      <div class="form-grid">
        <div class="field field--wide">
          <label class="field-label" for="expense-description">
            Description
          </label>
          <input
            id="expense-description"
            ref="descriptionInput"
            v-model="form.description"
            class="field-control"
            type="text"
            autocomplete="off"
            :aria-invalid="showError('description')"
            :aria-describedby="
              showError('description') ? 'expense-description-error' : undefined
            "
            @blur="handleBlur('description')"
          />
          <p
            v-if="showError('description')"
            id="expense-description-error"
            class="field-error"
            aria-live="polite"
          >
            {{ errorMessage('description') }}
          </p>
        </div>

        <div class="field">
          <label class="field-label" for="expense-amount">Cost</label>
          <input
            id="expense-amount"
            ref="amountInput"
            :value="form.amount"
            class="field-control"
            type="number"
            inputmode="decimal"
            step="0.01"
            min="0.01"
            max="1000000"
            autocomplete="off"
            :aria-invalid="showError('amount')"
            :aria-describedby="
              showError('amount') ? 'expense-amount-error' : undefined
            "
            @input="handleAmountInput"
            @blur="handleBlur('amount')"
          />
          <p
            v-if="showError('amount')"
            id="expense-amount-error"
            class="field-error"
            aria-live="polite"
          >
            {{ errorMessage('amount') }}
          </p>
        </div>

        <div class="field">
          <label class="field-label" for="expense-category">Category</label>
          <select
            id="expense-category"
            ref="categorySelect"
            v-model="form.category"
            class="field-control"
            :aria-invalid="showError('category')"
            :aria-describedby="
              showError('category') ? 'expense-category-error' : undefined
            "
            @blur="handleBlur('category')"
          >
            <option value="" disabled>Select category</option>
            <option
              v-for="category in categoryOptions"
              :key="category"
              :value="category"
            >
              {{ category }}
            </option>
          </select>
          <p
            v-if="showError('category')"
            id="expense-category-error"
            class="field-error"
            aria-live="polite"
          >
            {{ errorMessage('category') }}
          </p>
        </div>

        <div class="field field--wide">
          <label class="field-label" for="expense-date">Date</label>
          <input
            id="expense-date"
            ref="dateInput"
            v-model="dateValue"
            class="field-control"
            type="date"
            autocomplete="off"
            :aria-invalid="showError('date')"
            :aria-describedby="
              showError('date') ? 'expense-date-error' : undefined
            "
            @blur="handleBlur('date')"
          />
          <p
            v-if="showError('date')"
            id="expense-date-error"
            class="field-error"
            aria-live="polite"
          >
            {{ errorMessage('date') }}
          </p>
        </div>
      </div>

      <div class="form-actions">
        <button class="button button--primary" type="submit" :disabled="!isValid">
          {{ isEditing ? 'Save' : 'Add expense' }}
        </button>
        <button class="button button--ghost" type="button" @click="handleCancel">
          Cancel
        </button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.expense-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.form-title {
  font-size: 1.15rem;
  font-weight: 600;
}

.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.field--wide {
  grid-column: 1 / -1;
}

.field-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.field-control {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  font: inherit;
  color: var(--color-text);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.field-control:focus-visible {
  border-color: var(--color-accent);
  outline: 2px solid var(--color-accent);
  outline-offset: 1px;
}

.field-control[aria-invalid='true'] {
  border-color: var(--color-danger);
}

.field-error {
  font-size: 0.8125rem;
  color: var(--color-danger);
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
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

.button--primary:hover:not(:disabled) {
  background: var(--color-accent-hover);
  border-color: var(--color-accent-hover);
}

.button--primary:active:not(:disabled) {
  box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.2);
}

.button--primary:disabled {
  cursor: not-allowed;
  opacity: 0.55;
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

@media (max-width: 600px) {
  .expense-form {
    padding: var(--space-4);
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
