import { Lock, Unlock, ArrowRight, ShieldCheck } from "lucide-react";
import { POLICY_BRIEF } from "../data/policyCase";
import type { InitialJudgment, Stance } from "../types/lesson";

interface InitialJudgmentStageProps {
  judgment: InitialJudgment;
  onChangeStance: (stance: Stance) => void;
  onChangeReason: (reason: string) => void;
  onSealAndContinue: () => void;
  onUnseal: () => void;
  onGoToEvidence: () => void;
}

export function InitialJudgmentStage({
  judgment,
  onChangeStance,
  onChangeReason,
  onSealAndContinue,
  onUnseal,
  onGoToEvidence,
}: InitialJudgmentStageProps) {
  const canSeal =
    (judgment.stance === "찬성" || judgment.stance === "반대") &&
    judgment.reason.trim().length >= 4;

  return (
    <section aria-labelledby="stage1-heading" className="space-y-8">
      {/* Policy Case Briefing Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
          <span>사회과 정책 탐구</span>
          <span aria-hidden="true">·</span>
          <span>{POLICY_BRIEF.subtitle}</span>
        </div>

        <h1
          id="stage1-heading"
          className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 leading-tight max-w-3xl"
        >
          {POLICY_BRIEF.title}
        </h1>

        <p className="mt-4 text-slate-600 text-base leading-relaxed max-w-3xl">
          {POLICY_BRIEF.summary}
        </p>

        {/* 4-column metric strip */}
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {POLICY_BRIEF.keyMetrics.map((metric) => (
            <div key={metric.label} className="bg-slate-50 rounded-lg p-4 border border-slate-200/70">
              <div className="text-xs text-slate-500">{metric.label}</div>
              <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                {metric.value}
              </div>
              <div className="mt-1 text-xs text-slate-500">{metric.unit}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Local-Only Initial Judgment Sentence Builder */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              01. AI에게 알리지 않고 나만의 초기 판단 기록하기
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              다른 사람의 입장이나 AI의 이야기를 듣기 전에, 지금 내 머릿속에 떠오른 첫 생각을 그대로 적어 둡니다.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 shrink-0">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>AI 비전송 · 내 기기에만 보관</span>
          </div>
        </div>

        {!judgment.isSealed ? (
          <div className="mt-6 space-y-6">
            {/* Exact Sentence Frame */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-3 text-lg sm:text-xl font-medium text-slate-900 leading-relaxed">
                <span>“나는 노선 감축안에</span>

                <div
                  role="group"
                  aria-label="노선 감축안 찬반 선택"
                  className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg"
                >
                  {(["찬성", "반대"] as const).map((option) => {
                    const selected = judgment.stance === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => onChangeStance(option)}
                        aria-pressed={selected}
                        className={`px-4 py-1.5 text-base font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? option === "찬성"
                              ? "bg-sky-700 text-white"
                              : "bg-slate-900 text-white"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                <span>한다.</span>
              </div>

              <div className="space-y-2.5">
                <label
                  htmlFor="initial-reason-input"
                  className="block text-lg sm:text-xl font-medium text-slate-900"
                >
                  지금 생각하는 가장 중요한 이유는
                </label>
                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <textarea
                    id="initial-reason-input"
                    rows={2}
                    value={judgment.reason}
                    onChange={(e) => onChangeReason(e.target.value)}
                    placeholder="예: 적자가 계속 쌓이면 결국 모든 시민의 세금 부담이 커지고 자주 타는 버스도 줄어들 수 있기 때문"
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none"
                  />
                  <span className="text-lg sm:text-xl font-medium text-slate-900 whitespace-nowrap shrink-0 pb-2">
                    이다.”
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                3단계 AI 탐색에서는 이 문장을 서버로 보내지 않으므로, AI가 내 입장에 맞춰 아부하거나 설득하지 않습니다.
              </p>

              <button
                type="button"
                disabled={!canSeal}
                onClick={onSealAndContinue}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>초기 판단 봉인하고 자료 보러 가기</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <Lock className="w-4 h-4 text-sky-700" aria-hidden="true" />
                  <span>초기 판단 보관 완료</span>
                  {judgment.recordedAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{judgment.recordedAt}</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onUnseal}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>기록 수정하기</span>
                </button>
              </div>

              <p className="text-lg font-medium text-slate-900 leading-relaxed">
                “나는 노선 감축안에{" "}
                <span className="font-semibold text-sky-800 underline decoration-sky-300 underline-offset-4">
                  {judgment.stance}
                </span>
                한다. 지금 생각하는 가장 중요한 이유는{" "}
                <span className="font-semibold text-slate-900">{judgment.reason}</span>
                이다.”
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onGoToEvidence}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>2단계: 정책·현장 자료 살펴보기</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
