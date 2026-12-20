export type Course = {
  id: string
  title: string
  group: string
  exam: string
  subject: string
  price: number
  count: number
  minutes: number
  about: string
  art: number
  topics: string[]
  grade: string
  bundleOnly?: boolean
  parent?: string | null
}
export type Paper = {
  id: string
  title: string
  category: string
  subject: string
  year: number | null
  maxMarks: number
  durationMinutes: number
  description: string | null
  fileUrl: string
}
export type Standing = {
  rank: number
  name: string
  exam: string
  score: number
  max: number
  subject: boolean
}
export function money(price: number) {
  return price
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
        minimumFractionDigits: 0,
      }).format(price / 100)
    : "Free"
}
export const categories = [
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
  "NEET",
  "JEE Main",
  "JEE Advanced",
]
export function artwork(subject: string) {
  const text = subject.toLowerCase()
  if (text.includes("math")) return 2
  if (text.includes("bio")) return 5
  if (text.includes("chem")) return 3
  if (text.includes("phys")) return 6
  if (text.includes("science")) return 7
  return 1
}
