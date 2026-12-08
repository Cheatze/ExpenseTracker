export enum Category {
  Food = 'Food',
  Transport = 'Transport',
  Entertainment = 'Entertainment',
  Other = 'Other',
}

export enum SortField {
  Date = 'date',
  Amount = 'amount',
}

export enum SortOrder {
  Asc = 'asc',
  Desc = 'desc',
}

export interface Expense {
  id: string
  description: string
  amount: number
  category: Category
  date: string
}

export interface ExpenseFilters {
  category: Category | 'All'
  sortField: SortField
  sortOrder: SortOrder
}

export interface ExpenseFormSubmission {
  id: string | null
  expense: Omit<Expense, 'id'>
}
