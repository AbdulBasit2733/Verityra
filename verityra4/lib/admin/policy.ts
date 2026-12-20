export const maxAttempts = 3
export function validAttempts(n: unknown) {
  return (
    n === undefined ||
    (typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= maxAttempts)
  )
}
export function withinRefundWindow(created: number, now = Date.now()) {
  return created <= now && now - created <= 7 * 86400000
}
export function pageNumber(raw: string | undefined) {
  const n = Number(raw)
  return Number.isSafeInteger(n) && n > 0 && n < 1000000 ? n : 1
}
export const pageSize = 25
