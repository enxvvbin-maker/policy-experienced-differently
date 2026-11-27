export type LessonStage =
  | "judgment"
  | "evidence"
  | "explore"
  | "reflect"
  | "classroom";

export type Stance = "찬성" | "반대" | "";

export interface InitialJudgment {
  stance: Stance;
  reason: string;
  isSealed: boolean;
  recordedAt: string | null;
}

export type EvidenceKind = "fact" | "voice";

export interface EvidenceItem {
  id: string;
  kind: EvidenceKind;
  routeId: string;
  title: string;
  sourceLabel: string;
  dateLabel: string;
  quoteOrData: string;
  metricHighlight?: string;
}

export interface PolicyRoute {
  id: string;
  code: string;
  name: string;
  zoneLabel: string;
  statusAfter: "폐지" | "심야 단축" | "배차 확대" | "배차 단축";
  dailyRiders: number;
  intervalBeforeMin: number;
  intervalAfterMin: number | null;
  annualBalanceLabel: string;
  primaryUsers: string;
  impactSummary: string;
}

export interface StakeholderPersona {
  id: string;
  role: string;
  tagLabel: string;
  context: string;
  starterQuestions: string[];
  isCustom?: boolean;
}

export interface AiExplorationTurn {
  id: string;
  personaId: string;
  stakeholderRole: string;
  question: string;
  firstPersonVoice: string;
  coreConcern: string;
  assumptionsMadeByAI: string;
  suggestedVerificationQuestion: string;
  createdAt: string;
}

export type VerificationStatus =
  | "unreviewed"
  | "supported"
  | "needs_check"
  | "may_differ";

export interface SavedPerspectiveReview {
  turn: AiExplorationTurn;
  status: VerificationStatus;
  linkedEvidenceId: string;
  studentNote: string;
}

export type StanceChange = "maintained" | "refined" | "changed" | "";

export interface FinalReflection {
  stanceChange: StanceChange;
  revisedPosition: string;
  differentExperiencesNote: string;
  aiLimitationNote: string;
}

export interface PeerReply {
  id: string;
  authorId: string;
  authorName: string;
  message: string;
  createdAt: string;
}

export interface SharedPerspectivePost {
  id: string;
  authorId: string;
  authorName: string;
  initialStance: Stance;
  initialReason: string;
  stanceChange: StanceChange;
  keyStakeholder: string;
  perspectiveSummary: string;
  broadenedVoterIds: string[];
  replies: PeerReply[];
  createdAt: string;
}

