import type { LessonStage } from "../types/lesson";

interface HeaderBarProps {
  currentStage: LessonStage;
  onSelectStage: (stage: LessonStage) => void;
  onOpenExport: () => void;
  isJudgmentSealed: boolean;
  savedAiCount: number;
}

const NAV_ITEMS: { id: LessonStage; label: string }[] = [
  { id: "judgment", label: "1. 초기 판단" },
  { id: "evidence", label: "2. 정책·현장 자료" },
  { id: "explore", label: "3. AI 관점 탐색" },
  { id: "reflect", label: "4. 구분 및 성찰" },
  { id: "classroom", label: "5. 학급 관점 공유" },
];

export function HeaderBar({
  currentStage,
  onSelectStage,
  onOpenExport,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectStage("judgment");
          }}
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          정책 시선 탐구실
        </a>

        <nav
          aria-label="수업 단계 이동"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentStage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectStage(item.id)}
                aria-current={isActive ? "step" : undefined}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? "text-sky-700 font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-sky-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            학습 기록 저장
          </button>
        </div>
      </div>

      {/* Mobile stage bar (kept compact within 15% mobile height budget) */}
      <nav
        aria-label="모바일 단계 이동"
        className="md:hidden border-t border-slate-100 px-3 py-1.5 flex items-center justify-between gap-1 overflow-x-auto bg-white"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = currentStage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectStage(item.id)}
              className={`px-2.5 py-1.5 text-xs rounded-md whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? "bg-sky-50 text-sky-800 font-semibold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
