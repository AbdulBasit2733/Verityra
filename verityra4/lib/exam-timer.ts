export function formatTimerDigits(totalSeconds: number): {
  hours: string
  minutes: string
  seconds: string
  formatted: string
} {
  const isNegative = totalSeconds < 0
  const absSec = Math.abs(totalSeconds)
  const h = Math.floor(absSec / 3600)
  const m = Math.floor((absSec % 3600) / 60)
  const s = Math.floor(absSec % 60)

  const pad = (n: number) => n.toString().padStart(2, "0")
  const hours = pad(h)
  const minutes = pad(m)
  const seconds = pad(s)
  const prefix = isNegative ? "+ " : ""

  return {
    hours,
    minutes,
    seconds,
    formatted: `${prefix}${hours}:${minutes}:${seconds}`,
  }
}
