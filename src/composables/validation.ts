import { Category } from '../types'
import type { Expense } from '../types'
import { isValidDMY } from './date'

export interface ValidationResult {
  valid: boolean
  message?: string
}

const MAX_DESCRIPTION_LENGTH = 100
const MAX_AMOUNT = 1_000_000
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/

export function validateDescription(value: string): ValidationResult {
  const trimmed = value.trim()
  if (trimmed.length === 0) {
    return { valid: false, message: 'Description is required.' }
  }
  if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
    return {
      valid: false,
      message: `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
    }
  }
  return { valid: true }
}

export function validateAmount(value: string): ValidationResult {
  const trimmed = value.trim()
  if (trimmed.length === 0) {
    return { valid: false, message: 'Cost is required.' }
  }

  const amount = Number(trimmed)
  if (!Number.isFinite(amount)) {
    return { valid: false, message: 'Cost must be a valid number.' }
  }
  if (!AMOUNT_PATTERN.test(trimmed)) {
    return {
      valid: false,
      message: 'Cost must be a number with at most 2 decimal places.',
    }
  }
  if (amount <= 0) {
    return { valid: false, message: 'Cost must be greater than 0.' }
  }
  if (amount > MAX_AMOUNT) {
    return {
      valid: false,
      message: `Cost must not exceed ${MAX_AMOUNT.toLocaleString('en-US')}.`,
    }
  }
  return { valid: true }
}

export function validateCategory(value: string): ValidationResult {
  const categories: string[] = Object.values(Category)
  if (!categories.includes(value)) {
    return { valid: false, message: 'Select a valid category.' }
  }
  return { valid: true }
}

export function validateDate(value: string): ValidationResult {
  const trimmed = value.trim()
  if (trimmed.length === 0) {
    return { valid: false, message: 'Date is required.' }
  }
  if (!isValidDMY(trimmed)) {
    return { valid: false, message: 'Enter a valid date as DD-MM-YYYY.' }
  }
  return { valid: true }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isValidStoredAmount(value: unknown): boolean {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return false
  }
  if (value <= 0 || value > MAX_AMOUNT) {
    return false
  }
  return Math.round(value * 100) / 100 === value
}

function isValidCategoryValue(value: unknown): boolean {
  if (typeof value !== 'string') {
    return false
  }
  return Object.values(Category).some((category) => category === value)
}

export function isValidExpense(value: unknown): value is Expense {
  if (!isRecord(value)) {
    return false
  }
  if (typeof value.id !== 'string' || value.id.trim().length === 0) {
    return false
  }
  if (
    typeof value.description !== 'string' ||
    !validateDescription(value.description).valid
  ) {
    return false
  }
  if (!isValidStoredAmount(value.amount)) {
    return false
  }
  if (!isValidCategoryValue(value.category)) {
    return false
  }
  if (typeof value.date !== 'string' || !isValidDMY(value.date)) {
    return false
  }
  return true
}

export function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value)
}
