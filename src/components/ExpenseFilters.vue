<script setup lang="ts">
import { computed } from 'vue'
import { Category, SortField, SortOrder } from '../types'
import type { ExpenseFilters } from '../types'

const props = defineProps<{
  filters: ExpenseFilters
}>()

const emit = defineEmits<{
  'update:category': [category: Category | 'All']
  'update:sort': [sort: { field: SortField; order: SortOrder }]
}>()

const categoryOptions: Category[] = Object.values(Category)
const sortFieldOptions: SortField[] = Object.values(SortField)
const sortOrderOptions: SortOrder[] = Object.values(SortOrder)

const SORT_FIELD_LABELS: Record<SortField, string> = {
  [SortField.Date]: 'Date',
  [SortField.Amount]: 'Amount',
}

const SORT_ORDER_LABELS: Record<SortOrder, string> = {
  [SortOrder.Asc]: 'Ascending',
  [SortOrder.Desc]: 'Descending',
}

const selectedCategory = computed<Category | 'All'>({
  get: () => props.filters.category,
  set: (category) => emit('update:category', category),
})

const selectedSortField = computed<SortField>({
  get: () => props.filters.sortField,
  set: (field) =>
    emit('update:sort', { field, order: props.filters.sortOrder }),
})

const selectedSortOrder = computed<SortOrder>({
  get: () => props.filters.sortOrder,
  set: (order) =>
    emit('update:sort', { field: props.filters.sortField, order }),
})
</script>

<template>
  <section class="expense-filters" aria-labelledby="filters-title">
    <h2 id="filters-title" class="filters-title">Filter &amp; sort</h2>

    <div class="filters-grid">
      <div class="field">
        <label class="field-label" for="filter-category">Category</label>
        <select
          id="filter-category"
          v-model="selectedCategory"
          class="field-control"
        >
          <option value="All">All</option>
          <option
            v-for="category in categoryOptions"
            :key="category"
            :value="category"
          >
            {{ category }}
          </option>
        </select>
      </div>

      <div class="field">
        <label class="field-label" for="filter-sort-field">Sort by</label>
        <select
          id="filter-sort-field"
          v-model="selectedSortField"
          class="field-control"
        >
          <option
            v-for="field in sortFieldOptions"
            :key="field"
            :value="field"
          >
            {{ SORT_FIELD_LABELS[field] }}
          </option>
        </select>
      </div>

      <div class="field">
        <label class="field-label" for="filter-sort-order">Order</label>
        <select
          id="filter-sort-order"
          v-model="selectedSortOrder"
          class="field-control"
        >
          <option
            v-for="order in sortOrderOptions"
            :key="order"
            :value="order"
          >
            {{ SORT_ORDER_LABELS[order] }}
          </option>
        </select>
      </div>
    </div>
  </section>
</template>

<style scoped>
.expense-filters {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.filters-title {
  font-size: 1.15rem;
  font-weight: 600;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-3) var(--space-4);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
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

@media (max-width: 600px) {
  .filters-grid {
    grid-template-columns: 1fr;
  }
}
</style>
