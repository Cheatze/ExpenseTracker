const DMY_PATTERN = /^(\d{2})-(\d{2})-(\d{4})$/

export function parseDMY(value: string): Date | null {
  const match = DMY_PATTERN.exec(value.trim())
  if (match === null) {
    return null
  }

  const day = Number(match[1])
  const month = Number(match[2])
  const year = Number(match[3])

  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

export function isValidDMY(value: string): boolean {
  return parseDMY(value) !== null
}

export function formatDMY(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = String(date.getFullYear()).padStart(4, '0')
  return `${day}-${month}-${year}`
}

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function toISODate(value: string): string {
  const date = parseDMY(value)
  if (date === null) {
    return ''
  }

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = String(date.getFullYear()).padStart(4, '0')
  return `${year}-${month}-${day}`
}

export function fromISODate(value: string): string {
  const match = ISO_PATTERN.exec(value.trim())
  if (match === null) {
    return ''
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return ''
  }

  return formatDMY(date)
}
