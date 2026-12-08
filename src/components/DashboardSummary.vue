<script setup lang="ts">
import { computed } from 'vue'
import { Category } from '../types'
import { formatCurrency } from '../composables/format'

const props = withDefaults(
  defineProps<{
    total: number
    categoryTotals: Record<Category, number>
    activeCategory?: Category | 'All'
  }>(),
  { activeCategory: 'All' },
)

const CATEGORY_ORDER: Category[] = [
  Category.Food,
  Category.Transport,
  Category.Entertainment,
  Category.Other,
]

const isFiltered = computed<boolean>(() => props.activeCategory !== 'All')
</script>

<template>
  <section class="dashboard-summary" aria-labelledby="summary-title">
    <div class="summary-header">
      <h2 id="summary-title" class="summary-title">Summary</h2>
      <p v-if="isFiltered" class="summary-caption">
        Category: {{ activeCategory }}
      </p>
    </div>

    <div class="summary-total">
      <p class="total-label">Total</p>
      <p class="total-amount">{{ formatCurrency(total) }}</p>
    </div>

    <dl class="summary-breakdown">
      <div
        v-for="category in CATEGORY_ORDER"
        :key="category"
        class="breakdown-item"
      >
        <dt class="breakdown-label">{{ category }}</dt>
        <dd class="breakdown-amount">
          {{ formatCurrency(categoryTotals[category]) }}
        </dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.dashboard-summary {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.summary-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: flex-start;
  gap: var(--space-3);
}

.summary-title {
  font-size: 1.15rem;
  font-weight: 600;
}

.summary-caption {
  font-size: 1rem;
  font-weight: 500;
  color: var(--color-text-muted);
}

.summary-total {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.total-label {
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.total-amount {
  font-size: 1.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.summary-breakdown {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: var(--space-2);
  margin: 0;
}

.breakdown-item {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-3);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.breakdown-label {
  font-size: 0.8125rem;
  color: var(--color-text-muted);
}

.breakdown-amount {
  margin: 0;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 600px) {
  .dashboard-summary {
    padding: var(--space-4);
  }

  .summary-breakdown {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .total-amount {
    font-size: 1.5rem;
  }
}
</style>
