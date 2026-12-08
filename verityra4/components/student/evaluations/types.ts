export interface StudentEvaluationRow {
  submissionId: string
  testSeriesId: string
  testTitle: string
  seriesTitle?: string | null
  subject?: string | null
  attemptNumber: number
  status: string
  submittedAt: string
  evaluatedAt: string | null
  score: number | null
  maxMarks: number | null
  percentage: number | null
  questionCount: number
  legibilityWarning: boolean
  uncertaintyFlag: boolean
}

export interface StudentEvaluationQuestion {
  id: string
  questionNumber: string
  maxMarks: number
  marksAwarded: number
  scoreBand: string
  feedback: string
  scoreExplanation?: string | null
  strengths: string
  missingConcepts: string | null
  improvementAdvice: string
  examinerExpectation: string
  correctAnswer?: string | null
  handwritingFeedback?: string | null
  adminNotes?: string | null
  isLegible: boolean
  isUncertain: boolean
}

export interface StudentEvaluationDetail {
  submissionId: string
  testSeriesId: string
  testTitle: string
  attemptNumber: number
  submittedAt: string
  status: string
  modelAnswerUrl?: string | null
  evaluation: {
    totalMarksAwarded: number
    maxMarks: number
    percentage: number
    generalFeedback: string
    handwritingFeedback?: string | null
    adminNotes?: string | null
    evaluatedAt: string | null
    legibilityWarning: boolean
    uncertaintyFlag: boolean
    questions: StudentEvaluationQuestion[]
  } | null
}
