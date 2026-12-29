export interface Membership {
  id: string
  role: "INSTITUTION_ADMIN" | "TEACHER" | "STUDENT"
  institution: {
    id: string
    code: string
    name: string
    status: string
    logoUrl: string | null
  }
}
export interface Me {
  id: string
  userCode: string
  firstName: string
  lastName: string | null
  email: string
  phone: string | null
  birthDate: string | null
  avatarUrl: string | null
  platformRole: "ADMIN" | "USER"
  memberships: Membership[]
  cameraConsent: boolean
}
export interface AuthResponse {
  accessToken: string
  user: Me
}
export interface Page<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}
export type GameType =
  "PAIRS" | "MULTIPLE_CHOICE" | "SPELLING" | "PHRASE_BUILDER"
export interface Level {
  id: string
  code: string
  name: string
  totalContents: number
  practicedContents: number
  masteredContents: number
  masteredPercent: number
  unlocked: boolean
  games: { type: GameType; available: boolean }[]
}
export interface Content {
  id: string
  label: string
  slug: string
  type: string
  videoUrl: string | null
  thumbnailUrl: string | null
  status?: string
  categoryId?: string
  progress?: { practiced: boolean; mastered: boolean }
}
export interface Category {
  id: string
  name: string
  levelCode?: string
}
export interface Institution {
  id: string
  code: string
  name: string
  contactEmail: string
  status: string
}
export interface Classroom {
  id: string
  institutionId?: string
  name: string
  code?: string
  description?: string | null
  studentCount?: number
  status?: string
  institution?: { id: string; name: string }
}
export interface Member {
  membershipId: string
  userCode: string
  firstName: string
  lastName: string | null
  role: string
}
export interface Student extends Member {
  enrollmentId: string
}
export interface ClassroomRequest {
  id: string
  type: string
  status: string
  firstName?: string
  lastName?: string
  userCode?: string
  user?: { firstName: string; lastName?: string; userCode: string }
  classroom?: { name: string }
  classroomName?: string
}
export interface Assignment {
  id: string
  title: string
  instructions: string | null
  levelCode: string
  requiredGames: GameType[]
  dueAt: string
  minScore: number
  studentStatus?: string
  score?: number
  position: number
}
export interface RoundResult {
  score: number
  firstTryCorrect: number
  secondTryCorrect: number
  newlyMastered: { contentId: string; label: string }[]
  unlockedLevel: string | null
  assignment: { score: number; minScore: number; status: string } | null
}
export interface Round {
  id: string
  gameType: GameType
  status: string
  expiresAt: string
  timeLimitSeconds: number
  pendingQuestionIds: string[]
  questions: {
    id: string
    gameType: GameType
    answered: boolean
    videoUrl?: string
    letterVideoUrls?: string[]
    firstLetter?: string
    options?: { id: string; label: string }[]
    tiles?: { id: string; label: string }[]
  }[]
  cards?: {
    id: string
    kind: string
    matched: boolean
    label?: string
    videoUrl?: string
  }[]
  result: RoundResult | null
}
export interface AnswerReceipt {
  isCorrect: boolean
  points: number | null
  correctAnswer: string | null
  retryQuestionIds: string[]
  roundCompleted: boolean
  result: RoundResult | null
}
export interface Progress {
  completedRounds: number
  averageScore: number
  levels: Level[]
  recentRounds: {
    id: string
    gameType: GameType
    score: number
    completedAt: string
  }[]
  activeRounds: Round[]
}
export interface LegalDocument {
  id: string
  type: string
  title: string
  body: string
  version: string
}
export const GAME_LABELS: Record<GameType, string> = {
  PAIRS: "Parejas",
  MULTIPLE_CHOICE: "Elige la correcta",
  SPELLING: "Deletreo receptivo",
  PHRASE_BUILDER: "Armar frases",
}
