export const sections = {
  overview: "Overview",
  masters: "Academic masters",
  boards: "Boards",
  standards: "Standards",
  subjects: "Subjects",
  "test-series": "Test series",
  tests: "Subject tests",
  "question-papers": "Question papers",
  submissions: "Submissions",
  students: "Students",
  payments: "Payments",
  profile: "My profile",
}
export type Section = keyof typeof sections
export type Collection = Exclude<Section, "overview" | "profile" | "masters">
export type Query = Record<string, string | string[] | undefined>
export type Row = {
  id: string
  name: string
  subtitle: string
  status: string
  cells: string[]
  details?: string[]
  url?: string
  code?: string
  description?: string
  order?: number
  results?: boolean
  refundable?: boolean
  linked?: boolean
}
export type Listing = {
  rows: Row[]
  total: number
  page: number
  query: string
  filter: string
  sort: string
}
export const masters = ["boards", "standards", "subjects"]
export function href(key: Section) {
  return (
    "/admin" +
    (key === "overview"
      ? ""
      : (masters.includes(key) ? "/masters" : "") + "/" + key)
  )
}
export function money(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(paise / 100)
}
export function date(d: Date) {
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  })
}
export function title(s: string) {
  return s
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (x) => x.toUpperCase())
}
export function param(v: string | string[] | undefined) {
  return typeof v === "string" ? v.trim().slice(0, 120) : ""
}
export const columns: Record<Collection, string[]> = {
  boards: ["Board", "Code"],
  subjects: ["Subject", "Code"],
  standards: ["Standard", "Code", "Order"],
  "test-series": ["Series", "Tests", "Price", "Results"],
  tests: ["Subject test", "Duration", "Marks", "Price"],
  "question-papers": ["Paper", "Year", "Marks", "Duration"],
  students: ["Student", "Enrolments", "Submissions", "Joined"],
  submissions: ["Student", "Test", "Attempt", "Received"],
  payments: ["Student", "Order", "Amount", "Date"],
}
export const filters: Record<Collection, string[]> = {
  boards: ["Active", "Inactive"],
  subjects: ["Active", "Inactive"],
  standards: ["Active", "Inactive"],
  "test-series": ["Draft", "Published", "Archived"],
  tests: ["Draft", "Published", "Archived"],
  "question-papers": ["Published", "Draft"],
  students: ["Active", "Suspended"],
  submissions: [
    "Pending",
    "Processing",
    "Review required",
    "Completed",
    "Failed",
  ],
  payments: [
    "Pending",
    "Authorized",
    "Completed",
    "Failed",
    "Refund pending",
    "Refunded",
    "Partially refunded",
  ],
}
export type Option = { id: string; title: string }
export type EditorData = {
  id?: string
  title?: string
  description?: string | null
  subject?: string
  category?: string
  standard?: string | null
  stream?: string | null
  academicYear?: string | null
  type?: string
  maxMarks?: number
  durationMinutes?: number
  maxAttempts?: number
  price?: number
  bundlePrice?: number | null
  isStandalone?: boolean
  isPublished?: boolean
  testSeriesId?: string | null
  studentInstructions?: string | null
  privateEvaluationInstructions?: string | null
  startDate?: string
  endDate?: string
  files?: Record<string, string | null>
  assigned?: Option[]
}
export type Options = {
  subjects: string[]
  standards: string[]
  boards: string[]
  series: Option[]
  tests: Option[]
}
export type Question = {
  id: string
  questionNumber: string
  marksAwarded: number
  maxMarks: number
  feedback: string
  adminNotes: string | null
}
export type Review = {
  id: string
  name: string
  test: string
  attempt: number
  status: string
  url: string
  max: number
  notes: string
  questions: Question[]
  history: string[]
  version: string
}
export type Overview = {
  dates: string[]
  income: number[]
  enrolments: number[]
  counts: number[]
  previous: number[]
  queue: Option[]
  recent: Option[]
  range: string
  start: string
  end: string
}
