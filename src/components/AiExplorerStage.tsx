import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Send,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { PRESET_STAKEHOLDERS } from "../data/policyCase";
import type { AiExplorationTurn, StakeholderPersona } from "../types/lesson";

interface AiExplorerStageProps {
  personas: StakeholderPersona[];
  onAddCustomPersona: (role: string, context: string) => StakeholderPersona;
  turns: AiExplorationTurn[];
  onAppendTurn: (turn: AiExplorationTurn) => void;
  savedTurnIds: string[];
  onToggleSaveTurn: (turn: AiExplorationTurn) => void;
  onGoToReflect: () => void;
}

export function AiExplorerStage({
  personas,
  onAddCustomPersona,
  turns,
  onAppendTurn,
  savedTurnIds,
  onToggleSaveTurn,
  onGoToReflect,
}: AiExplorerStageProps) {
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(
    personas[0]?.id ?? PRESET_STAKEHOLDERS[0].id
  );
  const [questionInput, setQuestionInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [showCustomForm, setShowCustomForm] = useState<boolean>(false);
  const [customRole, setCustomRole] = useState<string>("");
  const [customContext, setCustomContext] = useState<string>("");

  const activePersona =
    personas.find((p) => p.id === selectedPersonaId) ?? personas[0];

  const personaTurns = turns.filter((t) => t.personaId === activePersona.id);

  async function askPersona(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      // Strictly send only stakeholder role/context and question; NEVER send Stage 1 initial judgment.
      const res = await fetch("/api/explore-perspective", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stakeholderRole: activePersona.role,
          stakeholderContext: activePersona.context,
          question: trimmed,
          history: personaTurns.map((t) => ({
            question: t.question,
            firstPersonVoice: t.firstPersonVoice,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI 관점 탐색 요청에 실패했습니다.");
      }

      const newTurn: AiExplorationTurn = {
        id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        personaId: activePersona.id,
        stakeholderRole: activePersona.role,
        question: trimmed,
        firstPersonVoice: data.firstPersonVoice,
        coreConcern: data.coreConcern,
        assumptionsMadeByAI: data.assumptionsMadeByAI,
        suggestedVerificationQuestion: data.suggestedVerificationQuestion,
        createdAt: new Date().toLocaleTimeString("ko-KR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      onAppendTurn(newTurn);
      setQuestionInput("");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "응답을 불러오는 중 문제가 발생했습니다."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleCreateCustomPersona(e: React.FormEvent) {
    e.preventDefault();
    if (!customRole.trim()) return;
    const created = onAddCustomPersona(
      customRole.trim(),
      customContext.trim() || "한빛시 버스 노선 감축안의 영향을 받는 시민"
    );
    setSelectedPersonaId(created.id);
    setCustomRole("");
    setCustomContext("");
    setShowCustomForm(false);
  }

  return (
    <section aria-labelledby="stage3-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>3단계</span>
            <span aria-hidden="true">·</span>
            <span>AI 가상 이해관계자 탐색</span>
          </div>
          <h1
            id="stage3-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-900"
          >
            다양한 사람의 시선으로 정책 묻고 듣기
          </h1>
        </div>

        <button
          type="button"
          onClick={onGoToReflect}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>4단계: 사실과 구분해 검토하기 ({savedTurnIds.length})</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Explicit Epistemic & Privacy Notice */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="text-sm font-semibold text-slate-900">
              초기 판단 비연동 모드 작동 중
            </div>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              1단계에서 기록한 찬반 입장과 이유는 AI에 전달되지 않습니다. AI가 내 생각에 동조하지 않고 독립된 가상 시선을 보여줍니다.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="text-sm font-semibold text-slate-900">
              AI 대답은 ‘가상 추론’입니다
            </div>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              AI가 들려주는 이야기는 실제 인터뷰가 아닙니다. AI가 어떤 가정을 했는지 확인하고, 비교함에 담아 2단계 실제 자료와 대조해 보세요.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Stakeholder Selector */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              탐색할 이해관계자 선택
            </h2>
            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800 whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>직접 추가</span>
            </button>
          </div>

          {showCustomForm && (
            <form
              onSubmit={handleCreateCustomPersona}
              className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3"
            >
              <div>
                <label
                  htmlFor="custom-role"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  인물 / 역할 이름
                </label>
                <input
                  id="custom-role"
                  type="text"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  placeholder="예: 시립병원 외래 방문 어르신"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:border-sky-600 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="custom-context"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  상황 설명 (선택)
                </label>
                <input
                  id="custom-context"
                  type="text"
                  value={customContext}
                  onChange={(e) => setCustomContext(e.target.value)}
                  placeholder="예: 104번 버스를 타고 주 2회 병원에 가는 주민"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:border-sky-600 focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={!customRole.trim()}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-700 rounded-md hover:bg-sky-800 disabled:bg-slate-300"
                >
                  추가하기
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {personas.map((persona) => {
              const isSelected = persona.id === activePersona.id;
              const turnCount = turns.filter((t) => t.personaId === persona.id).length;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => setSelectedPersonaId(persona.id)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                    isSelected
                      ? "bg-sky-50/80 border-sky-300 text-slate-900"
                      : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{persona.role}</span>
                    {turnCount > 0 && (
                      <span className="text-xs font-mono text-sky-800 tabular-nums shrink-0">
                        대화 {turnCount}건
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {persona.tagLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: AI Perspective Interview Studio */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          {/* Active Persona Header */}
          <div className="pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>가상 탐색 대상</span>
              <span aria-hidden="true">·</span>
              <span>{activePersona.tagLabel}</span>
            </div>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              {activePersona.role}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{activePersona.context}</p>
          </div>

          {/* Starter Questions */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500">
              눌러서 바로 물어보기
            </div>
            <div className="flex flex-wrap gap-2">
              {activePersona.starterQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isLoading}
                  onClick={() => askPersona(q)}
                  className="text-left px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:border-slate-300 disabled:opacity-50 transition-colors"
                >
                  “{q}”
                </button>
              ))}
            </div>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-semibold">응답을 가져오지 못했습니다</div>
                <p className="text-xs mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Conversation Feed */}
          <div className="space-y-4">
            {personaTurns.length === 0 && !isLoading ? (
              <div className="py-10 px-4 text-center bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-sm text-slate-600">
                  위의 추천 질문을 누르거나 아래 입력창에 질문을 적어{" "}
                  <strong className="font-semibold text-slate-900">
                    {activePersona.role}
                  </strong>
                  의 가상 시선을 탐색해 보세요.
                </p>
              </div>
            ) : (
              personaTurns.map((turn) => {
                const isSaved = savedTurnIds.includes(turn.id);
                return (
                  <article
                    key={turn.id}
                    className="border border-slate-200 rounded-xl overflow-hidden"
                  >
                    {/* Student Question */}
                    <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
                      <div className="text-sm font-medium text-slate-900">
                        <span className="text-sky-800 font-semibold mr-2">학생 질문</span>
                        {turn.question}
                      </div>
                      <span className="text-xs text-slate-400 tabular-nums shrink-0">
                        {turn.createdAt}
                      </span>
                    </div>

                    {/* AI Virtual Response */}
                    <div className="p-5 bg-white space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>AI 가상 추론 · 실제 당사자 발언 아님</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleSaveTurn(turn)}
                          aria-pressed={isSaved}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                            isSaved
                              ? "bg-emerald-700 text-white border-emerald-700"
                              : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>4단계 비교함에 담김</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>비교함에 담아 검증하기</span>
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-base text-slate-900 leading-relaxed">
                        “{turn.firstPersonVoice}”
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                        <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200/70">
                          <div className="text-xs font-semibold text-slate-700">
                            이 관점의 핵심 관심사
                          </div>
                          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                            {turn.coreConcern}
                          </p>
                        </div>

                        <div className="bg-amber-50/70 rounded-lg p-3.5 border border-amber-200/80">
                          <div className="text-xs font-semibold text-amber-900">
                            AI가 임의로 가정한 전제 (검증 필요)
                          </div>
                          <p className="mt-1 text-xs text-amber-900/90 leading-relaxed">
                            {turn.assumptionsMadeByAI}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-600">
                        <span>
                          <strong className="font-semibold text-slate-800">
                            확인해 볼 질문:
                          </strong>{" "}
                          {turn.suggestedVerificationQuestion}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })
            )}

            {isLoading && (
              <div className="p-5 border border-slate-200 rounded-xl bg-slate-50 flex items-center gap-3 text-sm text-slate-600">
                <Loader2 className="w-4 h-4 animate-spin text-sky-700" aria-hidden="true" />
                <span>{activePersona.role} 관점의 가상 시선을 구성하고 있습니다...</span>
              </div>
            )}
          </div>

          {/* Question Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askPersona(questionInput);
            }}
            className="pt-2 flex flex-col sm:flex-row gap-2.5"
          >
            <label htmlFor="ai-question-input" className="sr-only">
              이해관계자에게 물어볼 질문 입력
            </label>
            <input
              id="ai-question-input"
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              disabled={isLoading}
              placeholder={`${activePersona.role}에게 정책 경험이나 우려를 직접 물어보세요...`}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none disabled:bg-slate-100"
            />
            <button
              type="submit"
              disabled={isLoading || !questionInput.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-500 transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>질문 보내기</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
