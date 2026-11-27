/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { HeaderBar } from "./components/HeaderBar";
import { InitialJudgmentStage } from "./components/InitialJudgmentStage";
import { PolicyNetworkStage } from "./components/PolicyNetworkStage";
import { AiExplorerStage } from "./components/AiExplorerStage";
import { VerificationReflectionStage } from "./components/VerificationReflectionStage";
import { ClassroomShareStage } from "./components/ClassroomShareStage";
import { WorksheetModal } from "./components/WorksheetModal";
import { PRESET_STAKEHOLDERS } from "./data/policyCase";
import type {
  AiExplorationTurn,
  FinalReflection,
  InitialJudgment,
  LessonStage,
  SavedPerspectiveReview,
  Stance,
  StakeholderPersona,
} from "./types/lesson";

const STORAGE_KEY = "civic_policy_lesson_v1";

interface PersistedLessonState {
  stage: LessonStage;
  judgment: InitialJudgment;
  pinnedEvidenceIds: string[];
  customPersonas: StakeholderPersona[];
  aiTurns: AiExplorationTurn[];
  reviews: SavedPerspectiveReview[];
  reflection: FinalReflection;
  studentId: string;
  studentName: string;
  roomCode: string;
}

const DEFAULT_JUDGMENT: InitialJudgment = {
  stance: "",
  reason: "",
  isSealed: false,
  recordedAt: null,
};

const DEFAULT_REFLECTION: FinalReflection = {
  stanceChange: "",
  revisedPosition: "",
  differentExperiencesNote: "",
  aiLimitationNote: "",
};

function getInitialRoomFromUrl(savedRoom?: string): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("room");
    if (fromUrl && fromUrl.trim()) {
      return fromUrl
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9가-힣_-]/g, "")
        .slice(0, 24);
    }
  } catch {
    // Ignore URL errors
  }
  return savedRoom || "HANBIT-1";
}

function loadSavedState(): Partial<PersistedLessonState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedLessonState>;
  } catch {
    return {};
  }
}

export default function App() {
  const initial = loadSavedState();

  const [studentId] = useState<string>(
    () =>
      initial.studentId ||
      `stu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );
  const [studentName, setStudentName] = useState<string>(
    initial.studentName ?? ""
  );
  const [roomCode, setRoomCode] = useState<string>(() =>
    getInitialRoomFromUrl(initial.roomCode)
  );

  const [currentStage, setCurrentStage] = useState<LessonStage>(
    initial.stage ?? "judgment"
  );
  const [judgment, setJudgment] = useState<InitialJudgment>(
    initial.judgment ?? DEFAULT_JUDGMENT
  );
  const [pinnedEvidenceIds, setPinnedEvidenceIds] = useState<string[]>(
    initial.pinnedEvidenceIds ?? ["ev-fact-budget", "ev-voice-student"]
  );
  const [customPersonas, setCustomPersonas] = useState<StakeholderPersona[]>(
    initial.customPersonas ?? []
  );
  const [aiTurns, setAiTurns] = useState<AiExplorationTurn[]>(
    initial.aiTurns ?? []
  );
  const [reviews, setReviews] = useState<SavedPerspectiveReview[]>(
    initial.reviews ?? []
  );
  const [reflection, setReflection] = useState<FinalReflection>(
    initial.reflection ?? DEFAULT_REFLECTION
  );
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  useEffect(() => {
    const payload: PersistedLessonState = {
      stage: currentStage,
      judgment,
      pinnedEvidenceIds,
      customPersonas,
      aiTurns,
      reviews,
      reflection,
      studentId,
      studentName,
      roomCode,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    currentStage,
    judgment,
    pinnedEvidenceIds,
    customPersonas,
    aiTurns,
    reviews,
    reflection,
    studentId,
    studentName,
    roomCode,
  ]);

  function handleChangeRoomCode(nextCode: string) {
    setRoomCode(nextCode);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("room", nextCode);
      window.history.replaceState({}, "", url.toString());
    } catch {
      // Ignore history errors
    }
  }

  function handleSelectStage(stage: LessonStage) {
    setCurrentStage(stage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleChangeStance(stance: Stance) {
    setJudgment((prev) => ({ ...prev, stance }));
  }

  function handleChangeReason(reason: string) {
    setJudgment((prev) => ({ ...prev, reason }));
  }

  function handleSealAndContinue() {
    const timestamp = new Date().toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setJudgment((prev) => ({
      ...prev,
      isSealed: true,
      recordedAt: timestamp,
    }));
    handleSelectStage("evidence");
  }

  function handleUnseal() {
    setJudgment((prev) => ({ ...prev, isSealed: false }));
  }

  function handleTogglePinEvidence(id: string) {
    setPinnedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleAddCustomPersona(role: string, context: string): StakeholderPersona {
    const newPersona: StakeholderPersona = {
      id: `custom-${Date.now()}`,
      role,
      tagLabel: "직접 추가한 이해관계자",
      context,
      starterQuestions: [
        "노선 감축안이 시행되면 일상에서 가장 먼저 달라지는 점은 무엇인가요?",
        "이 정책에서 가장 억울하거나 걱정되는 부분은 무엇인가요?",
      ],
      isCustom: true,
    };
    setCustomPersonas((prev) => [newPersona, ...prev]);
    return newPersona;
  }

  function handleAppendTurn(turn: AiExplorationTurn) {
    setAiTurns((prev) => [...prev, turn]);
  }

  function handleToggleSaveTurn(turn: AiExplorationTurn) {
    setReviews((prev) => {
      const exists = prev.some((r) => r.turn.id === turn.id);
      if (exists) {
        return prev.filter((r) => r.turn.id !== turn.id);
      }
      return [
        ...prev,
        {
          turn,
          status: "unreviewed",
          linkedEvidenceId: "",
          studentNote: "",
        },
      ];
    });
  }

  function handleUpdateReview(
    turnId: string,
    patch: Partial<
      Pick<SavedPerspectiveReview, "status" | "linkedEvidenceId" | "studentNote">
    >
  ) {
    setReviews((prev) =>
      prev.map((rev) => (rev.turn.id === turnId ? { ...rev, ...patch } : rev))
    );
  }

  function handleRemoveReview(turnId: string) {
    setReviews((prev) => prev.filter((rev) => rev.turn.id !== turnId));
  }

  function handleUpdateReflection(patch: Partial<FinalReflection>) {
    setReflection((prev) => ({ ...prev, ...patch }));
  }

  function handleResetSession() {
    localStorage.removeItem(STORAGE_KEY);
    setJudgment(DEFAULT_JUDGMENT);
    setPinnedEvidenceIds(["ev-fact-budget", "ev-voice-student"]);
    setCustomPersonas([]);
    setAiTurns([]);
    setReviews([]);
    setReflection(DEFAULT_REFLECTION);
    handleSelectStage("judgment");
  }

  const allPersonas = [...customPersonas, ...PRESET_STAKEHOLDERS];
  const savedTurnIds = reviews.map((r) => r.turn.id);
  const defaultStakeholderHint =
    reviews[0]?.turn.stakeholderRole ?? aiTurns[0]?.stakeholderRole ?? "";

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <HeaderBar
        currentStage={currentStage}
        onSelectStage={handleSelectStage}
        onOpenExport={() => setIsExportOpen(true)}
        isJudgmentSealed={judgment.isSealed}
        savedAiCount={reviews.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {currentStage === "judgment" && (
          <InitialJudgmentStage
            judgment={judgment}
            onChangeStance={handleChangeStance}
            onChangeReason={handleChangeReason}
            onSealAndContinue={handleSealAndContinue}
            onUnseal={handleUnseal}
            onGoToEvidence={() => handleSelectStage("evidence")}
          />
        )}

        {currentStage === "evidence" && (
          <PolicyNetworkStage
            pinnedEvidenceIds={pinnedEvidenceIds}
            onTogglePinEvidence={handleTogglePinEvidence}
            onGoToExplore={() => handleSelectStage("explore")}
          />
        )}

        {currentStage === "explore" && (
          <AiExplorerStage
            personas={allPersonas}
            onAddCustomPersona={handleAddCustomPersona}
            turns={aiTurns}
            onAppendTurn={handleAppendTurn}
            savedTurnIds={savedTurnIds}
            onToggleSaveTurn={handleToggleSaveTurn}
            onGoToReflect={() => handleSelectStage("reflect")}
          />
        )}

        {currentStage === "reflect" && (
          <VerificationReflectionStage
            judgment={judgment}
            pinnedEvidenceIds={pinnedEvidenceIds}
            reviews={reviews}
            onUpdateReview={handleUpdateReview}
            onRemoveReview={handleRemoveReview}
            reflection={reflection}
            onUpdateReflection={handleUpdateReflection}
            onGoToEvidence={() => handleSelectStage("evidence")}
            onGoToExplore={() => handleSelectStage("explore")}
            onGoToClassroom={() => handleSelectStage("classroom")}
            onOpenExport={() => setIsExportOpen(true)}
          />
        )}

        {currentStage === "classroom" && (
          <ClassroomShareStage
            roomCode={roomCode}
            onChangeRoomCode={handleChangeRoomCode}
            studentId={studentId}
            studentName={studentName}
            onChangeStudentName={setStudentName}
            judgment={judgment}
            reflection={reflection}
            defaultStakeholderHint={defaultStakeholderHint}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            정책 시선 탐구실 · 사회과 정책 다각도 탐구 활동 (초기 판단은 내 브라우저에만 저장됩니다)
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsExportOpen(true)}
              className="hover:text-slate-900 underline underline-offset-4"
            >
              학습 기록지 보기
            </button>
            <button
              type="button"
              onClick={handleResetSession}
              className="hover:text-red-700 underline underline-offset-4"
            >
              활동 기록 초기화
            </button>
          </div>
        </div>
      </footer>

      <WorksheetModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        judgment={judgment}
        pinnedEvidenceIds={pinnedEvidenceIds}
        reviews={reviews}
        reflection={reflection}
      />
    </div>
  );
}
