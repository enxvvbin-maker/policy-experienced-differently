import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  FileText,
  MessageSquareQuote,
  Unlock,
} from "lucide-react";
import { VERIFIED_EVIDENCE } from "../data/policyCase";
import type {
  FinalReflection,
  InitialJudgment,
  SavedPerspectiveReview,
  StanceChange,
  VerificationStatus,
} from "../types/lesson";

interface VerificationReflectionStageProps {
  judgment: InitialJudgment;
  pinnedEvidenceIds: string[];
  reviews: SavedPerspectiveReview[];
  onUpdateReview: (
    turnId: string,
    patch: Partial<Pick<SavedPerspectiveReview, "status" | "linkedEvidenceId" | "studentNote">>
  ) => void;
  onRemoveReview: (turnId: string) => void;
  reflection: FinalReflection;
  onUpdateReflection: (patch: Partial<FinalReflection>) => void;
  onGoToEvidence: () => void;
  onGoToExplore: () => void;
  onGoToClassroom: () => void;
  onOpenExport: () => void;
}

const VERIFICATION_OPTIONS: { id: VerificationStatus; label: string }[] = [
  { id: "supported", label: "실제 자료로 뒷받침됨" },
  { id: "needs_check", label: "추가 사실 확인 필요" },
  { id: "may_differ", label: "실제 당사자와 다를 수 있음" },
];

const STANCE_CHANGE_OPTIONS: { id: StanceChange; label: string }[] = [
  { id: "maintained", label: "초기 판단 유지" },
  { id: "refined", label: "조건·보완책 추가" },
  { id: "changed", label: "초기 판단 수정" },
];

export function VerificationReflectionStage({
  judgment,
  pinnedEvidenceIds,
  reviews,
  onUpdateReview,
  onRemoveReview,
  reflection,
  onUpdateReflection,
  onGoToEvidence,
  onGoToExplore,
  onGoToClassroom,
  onOpenExport,
}: VerificationReflectionStageProps) {
  const pinnedEvidence = VERIFIED_EVIDENCE.filter((item) =>
    pinnedEvidenceIds.includes(item.id)
  );

  return (
    <section aria-labelledby="stage4-heading" className="space-y-8">
      <div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>4단계</span>
          <span aria-hidden="true">·</span>
          <span>사실·당사자 목소리·AI 가상 관점 구분 및 성찰</span>
        </div>
        <h1
          id="stage4-heading"
          className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-900"
        >
          AI의 추론과 실제 현장의 목소리 구분하기
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl">
          AI가 만들어 준 가상의 관점을 실제 공식 통계 및 당사자 발언과 대조하여, 무엇이 확인된 사실이고 무엇이 AI의 추측인지 직접 분류해 봅니다.
        </p>
      </div>

      {/* Part A: Evidence & AI Verification Comparison Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Pinned Verified Evidence Reference */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                확보한 실제 자료 ({pinnedEvidence.length}건)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                검증 기준이 되는 공식 통계와 실제 당사자 발언
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToEvidence}
              className="text-xs font-medium text-sky-700 hover:text-sky-800 underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              자료 더 찾기
            </button>
          </div>

          {pinnedEvidence.length === 0 ? (
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600 space-y-3">
              <p>
                2단계에서 아직 고정한 실제 자료가 없습니다. 아래 전체 자료 목록을 참고하거나 2단계에서 중요한 자료를 고정해 오세요.
              </p>
              <button
                type="button"
                onClick={onGoToEvidence}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>2단계 자료실로 가기</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {pinnedEvidence.map((item) => {
                const isFact = item.kind === "fact";
                return (
                  <div
                    key={item.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold">
                      {isFact ? (
                        <FileText className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                      ) : (
                        <MessageSquareQuote
                          className="w-3.5 h-3.5 text-sky-700 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className={isFact ? "text-emerald-800" : "text-sky-800"}>
                        {isFact ? "공식 사실" : "실제 당사자 목소리"}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.quoteOrData}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Saved AI Perspectives Critical Review */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                AI 가상 관점 검토 보드 ({reviews.length}건)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                담아 둔 AI 가상 진술마다 실제 근거와의 일치 여부를 판정하세요.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToExplore}
              className="text-xs font-medium text-sky-700 hover:text-sky-800 underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              AI 관점 더 담기
            </button>
          </div>

          {reviews.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <p className="text-sm text-slate-600">
                아직 비교함에 담은 AI 가상 관점이 없습니다. 3단계에서 이해관계자와의 대화 중{" "}
                <strong className="font-semibold text-slate-900">
                  “비교함에 담아 검증하기”
                </strong>
                를 눌러 가져와 보세요.
              </p>
              <button
                type="button"
                onClick={onGoToExplore}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800"
              >
                <span>3단계 AI 관점 탐색으로 이동</span>
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {reviews.map((review) => (
                <article
                  key={review.turn.id}
                  className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>AI 가상 추론</span>
                        <span className="text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-700">{review.turn.stakeholderRole}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-slate-900 leading-relaxed">
                        “{review.turn.firstPersonVoice}”
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveReview(review.turn.id)}
                      className="text-xs text-slate-500 hover:text-red-700 underline underline-offset-2 shrink-0"
                    >
                      제외
                    </button>
                  </div>

                  <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <strong className="font-semibold">AI 스스로 밝힌 가정:</strong>{" "}
                    {review.turn.assumptionsMadeByAI}
                  </div>

                  {/* Student Verification Controls */}
                  <div className="space-y-3 pt-2 border-t border-slate-200/80">
                    <div>
                      <div className="text-xs font-semibold text-slate-700 mb-2">
                        1) 이 AI 관점에 대한 나의 구분 판정
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {VERIFICATION_OPTIONS.map((opt) => {
                          const selected = review.status === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                onUpdateReview(review.turn.id, { status: opt.id })
                              }
                              aria-pressed={selected}
                              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                                selected
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor={`link-ev-${review.turn.id}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          2) 대조한 실제 자료
                        </label>
                        <select
                          id={`link-ev-${review.turn.id}`}
                          value={review.linkedEvidenceId}
                          onChange={(e) =>
                            onUpdateReview(review.turn.id, {
                              linkedEvidenceId: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                        >
                          <option value="">관련 실제 자료 선택...</option>
                          {VERIFIED_EVIDENCE.map((ev) => (
                            <option key={ev.id} value={ev.id}>
                              [{ev.kind === "fact" ? "사실" : "당사자"}] {ev.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`note-${review.turn.id}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          3) 사실과 다른 점 · 추가로 물을 점
                        </label>
                        <input
                          id={`note-${review.turn.id}`}
                          type="text"
                          value={review.studentNote}
                          onChange={(e) =>
                            onUpdateReview(review.turn.id, {
                              studentNote: e.target.value,
                            })
                          }
                          placeholder="예: 공청회 발언과 겹치지만, 구체적 대체 시간은 확인 필요"
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Part B: Unveiling Initial Judgment & Final Reflection */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="pb-5 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
            <Unlock className="w-4 h-4" aria-hidden="true" />
            <span>1단계 초기 판단 봉인 해제</span>
          </div>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">
            처음 나의 판단과 지금의 시선 비교하기
          </h2>
        </div>

        {/* Revealed Stage 1 Judgment */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 mb-2">
            AI 탐색 전 내가 혼자 기록했던 초기 판단
          </div>
          {judgment.stance && judgment.reason ? (
            <p className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
              “나는 노선 감축안에{" "}
              <span className="font-semibold text-sky-800 underline decoration-sky-300 underline-offset-4">
                {judgment.stance}
              </span>
              한다. 지금 생각하는 가장 중요한 이유는{" "}
              <span className="font-semibold text-slate-900">{judgment.reason}</span>
              이다.”
            </p>
          ) : (
            <p className="text-sm text-slate-500">
              아직 1단계 초기 판단이 작성되지 않았습니다. 1단계에서 초기 판단을 먼저 기록하면 변화 과정을 더 선명하게 비교할 수 있습니다.
            </p>
          )}
        </div>

        {/* Reflection Questions */}
        <div className="space-y-5">
          <div>
            <div className="text-sm font-semibold text-slate-900 mb-2.5">
              1. 여러 관점과 자료를 검토한 뒤, 나의 판단은 어떻게 되었나요?
            </div>
            <div className="flex flex-wrap gap-2">
              {STANCE_CHANGE_OPTIONS.map((opt) => {
                const selected = reflection.stanceChange === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateReflection({ stanceChange: opt.id })}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? "bg-sky-700 text-white border-sky-700"
                        : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
                    }`}
                  >
                    {selected && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="refl-different-exp"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                2. 같은 노선 감축안이 누구에게는 도움이 되고, 누구에게는 어려움이 되었나요?
              </label>
              <textarea
                id="refl-different-exp"
                rows={4}
                value={reflection.differentExperiencesNote}
                onChange={(e) =>
                  onUpdateReflection({ differentExperiencesNote: e.target.value })
                }
                placeholder="같은 정책이라도 이용하는 시간대·지역·생활 여건에 따라 어떻게 다르게 경험되는지 적어 보세요."
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="refl-ai-limit"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                3. AI 가상 탐색을 실제 사실·당사자 목소리와 구분하며 배운 점은 무엇인가요?
              </label>
              <textarea
                id="refl-ai-limit"
                rows={4}
                value={reflection.aiLimitationNote}
                onChange={(e) =>
                  onUpdateReflection({ aiLimitationNote: e.target.value })
                }
                placeholder="AI가 놓치거나 과장할 수 있는 부분, 실제 당사자의 말을 꼭 들어야 하는 이유를 정리해 보세요."
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="refl-revised-pos"
              className="block text-sm font-semibold text-slate-900 mb-1.5"
            >
              4. 지금 내가 제안하는 최종 의견 (또는 필요한 보완 대책)
            </label>
            <textarea
              id="refl-revised-pos"
              rows={2}
              value={reflection.revisedPosition}
              onChange={(e) =>
                onUpdateReflection({ revisedPosition: e.target.value })
              }
              placeholder="예: 간선 배차 단축은 필요하지만, 104번·N22번 시간대에는 소형 수요응답형 버스나 환승 지원이 함께 마련되어야 한다고 생각합니다."
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <FileCheck2 className="w-4 h-4" aria-hidden="true" />
            <span>학습 기록지 저장</span>
          </button>

          <button
            type="button"
            onClick={onGoToClassroom}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>5단계: 친구들과 관점 공유하기</span>
          </button>
        </div>
      </div>
    </section>
  );
}
