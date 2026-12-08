export const EXPENSES_STORAGE_KEY = 'expense-tracker:expenses'

function getStorage(): Storage | null {
  try {
    return window.localStorage
  } catch (error) {
    console.warn('localStorage is not accessible.', error)
    return null
  }
}

export function load<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): T {
  const storage = getStorage()
  if (storage === null) {
    return fallback
  }

  try {
    const raw = storage.getItem(key)
    if (raw === null) {
      return fallback
    }

    const parsed: unknown = JSON.parse(raw)
    if (!isValid(parsed)) {
      console.warn(`Discarding invalid data stored under "${key}".`)
      return fallback
    }

    return parsed
  } catch (error) {
    console.warn(`Failed to load "${key}" from localStorage.`, error)
    return fallback
  }
}

export function save<T>(key: string, value: T): void {
  const storage = getStorage()
  if (storage === null) {
    return
  }

  try {
    storage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`Failed to save "${key}" to localStorage.`, error)
  }
}
