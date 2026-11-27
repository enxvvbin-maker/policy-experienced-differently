import { useState } from "react";
import { Check, Copy, Download, Printer, X } from "lucide-react";
import { POLICY_BRIEF, VERIFIED_EVIDENCE } from "../data/policyCase";
import type {
  FinalReflection,
  InitialJudgment,
  SavedPerspectiveReview,
} from "../types/lesson";

interface WorksheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  judgment: InitialJudgment;
  pinnedEvidenceIds: string[];
  reviews: SavedPerspectiveReview[];
  reflection: FinalReflection;
}

const STATUS_LABELS: Record<string, string> = {
  unreviewed: "미판정",
  supported: "실제 자료로 뒷받침됨",
  needs_check: "추가 사실 확인 필요",
  may_differ: "실제 당사자와 다를 수 있음",
};

const CHANGE_LABELS: Record<string, string> = {
  maintained: "초기 판단 유지",
  refined: "조건·보완책 추가",
  changed: "초기 판단 수정",
};

export function WorksheetModal({
  isOpen,
  onClose,
  judgment,
  pinnedEvidenceIds,
  reviews,
  reflection,
}: WorksheetModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const pinnedEvidence = VERIFIED_EVIDENCE.filter((e) =>
    pinnedEvidenceIds.includes(e.id)
  );

  function buildPlainText(): string {
    const lines: string[] = [
      `[정책 시선 탐구실 학습 기록지]`,
      `주제: ${POLICY_BRIEF.title}`,
      `작성 일시: ${new Date().toLocaleString("ko-KR")}`,
      "",
      "1. 나의 초기 판단 (AI 비입력 기록)",
      judgment.stance && judgment.reason
        ? `“나는 노선 감축안에 ${judgment.stance}한다. 지금 생각하는 가장 중요한 이유는 ${judgment.reason}이다.”`
        : "(아직 기록되지 않음)",
      "",
      "2. 고정한 실제 사실 및 당사자 목소리",
      ...(pinnedEvidence.length > 0
        ? pinnedEvidence.map(
            (ev, i) =>
              `  ${i + 1}) [${ev.kind === "fact" ? "공식 사실" : "당사자 목소리"}] ${ev.title} (${ev.sourceLabel})`
          )
        : ["  (고정한 자료 없음)"]),
      "",
      "3. AI 가상 관점과 사실 구분 검토",
      ...(reviews.length > 0
        ? reviews.map((rev, i) => {
            const linked = VERIFIED_EVIDENCE.find(
              (e) => e.id === rev.linkedEvidenceId
            );
            return [
              `  ${i + 1}) 대상: ${rev.turn.stakeholderRole}`,
              `     질문: ${rev.turn.question}`,
              `     AI 가상 진술: "${rev.turn.firstPersonVoice}"`,
              `     구분 판정: ${STATUS_LABELS[rev.status] ?? "미판정"}`,
              `     대조 자료: ${linked ? linked.title : "선택 안 함"}`,
              `     학생 메모: ${rev.studentNote || "(작성 안 함)"}`,
            ].join("\n");
          })
        : ["  (검토한 AI 가상 관점 없음)"]),
      "",
      "4. 최종 성찰",
      `- 판단 변화: ${CHANGE_LABELS[reflection.stanceChange] || "선택 안 함"}`,
      `- 같은 정책, 다른 경험: ${reflection.differentExperiencesNote || "(작성 안 함)"}`,
      `- AI 관점과 실제 사실 구분에서 배운 점: ${reflection.aiLimitationNote || "(작성 안 함)"}`,
      `- 최종 의견 / 보완 대책: ${reflection.revisedPosition || "(작성 안 함)"}`,
    ];
    return lines.join("\n");
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildPlainText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored silently
    }
  }

  function handleDownload() {
    const content = buildPlainText();
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "정책시선탐구실_학습기록지.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="worksheet-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 no-print">
          <h2 id="worksheet-modal-title" className="text-lg font-semibold text-slate-900">
            나의 정책 탐구 학습 기록지
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-slate-800">
          <div>
            <div className="text-xs text-slate-500">{POLICY_BRIEF.subtitle}</div>
            <div className="text-base font-semibold text-slate-900 mt-0.5">
              {POLICY_BRIEF.title}
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
            <div className="text-xs font-semibold text-slate-600">
              1. 초기 판단 (AI 비입력)
            </div>
            {judgment.stance && judgment.reason ? (
              <p className="font-medium text-slate-900">
                “나는 노선 감축안에 {judgment.stance}한다. 지금 생각하는 가장 중요한 이유는{" "}
                {judgment.reason}이다.”
              </p>
            ) : (
              <p className="text-slate-500">아직 작성되지 않았습니다.</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600">
              2. 확보한 실제 자료 ({pinnedEvidence.length}건)
            </div>
            {pinnedEvidence.length === 0 ? (
              <p className="text-slate-500 text-xs">고정한 실제 자료가 없습니다.</p>
            ) : (
              <ul className="space-y-1.5 list-disc pl-5 text-xs text-slate-700">
                {pinnedEvidence.map((ev) => (
                  <li key={ev.id}>
                    <strong>[{ev.kind === "fact" ? "사실" : "당사자"}]</strong> {ev.title}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600">
              3. AI 가상 관점 검토 결과 ({reviews.length}건)
            </div>
            {reviews.length === 0 ? (
              <p className="text-slate-500 text-xs">검토한 AI 가상 관점이 없습니다.</p>
            ) : (
              <div className="space-y-2.5">
                {reviews.map((rev) => (
                  <div
                    key={rev.turn.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1"
                  >
                    <div className="font-semibold text-slate-900">
                      {rev.turn.stakeholderRole} · 판정:{" "}
                      {STATUS_LABELS[rev.status] ?? "미판정"}
                    </div>
                    <p className="text-slate-700">“{rev.turn.firstPersonVoice}”</p>
                    {rev.studentNote && (
                      <p className="text-slate-600">검토 메모: {rev.studentNote}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200">
            <div className="text-xs font-semibold text-slate-600">4. 최종 성찰</div>
            <div className="text-xs space-y-1.5 text-slate-700">
              <p>
                <strong>판단 변화:</strong>{" "}
                {CHANGE_LABELS[reflection.stanceChange] || "미선택"}
              </p>
              <p>
                <strong>같은 정책, 다른 경험:</strong>{" "}
                {reflection.differentExperiencesNote || "(작성 전)"}
              </p>
              <p>
                <strong>AI와 실제 사실 구분 성찰:</strong>{" "}
                {reflection.aiLimitationNote || "(작성 전)"}
              </p>
              <p>
                <strong>최종 의견:</strong> {reflection.revisedPosition || "(작성 전)"}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-2.5 no-print">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>복사됨</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>텍스트 복사</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>인쇄하기</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>파일 저장 (.txt)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
