import { useState } from "react";
import { Bookmark, BookmarkCheck, ArrowRight, FileText, MessageSquareQuote } from "lucide-react";
import { POLICY_ROUTES, VERIFIED_EVIDENCE } from "../data/policyCase";
import type { EvidenceKind, PolicyRoute } from "../types/lesson";

interface PolicyNetworkStageProps {
  pinnedEvidenceIds: string[];
  onTogglePinEvidence: (id: string) => void;
  onGoToExplore: () => void;
}

export function PolicyNetworkStage({
  pinnedEvidenceIds,
  onTogglePinEvidence,
  onGoToExplore,
}: PolicyNetworkStageProps) {
  const [simMode, setSimMode] = useState<"before" | "after">("after");
  const [selectedRouteId, setSelectedRouteId] = useState<string>("route-104");
  const [evidenceFilter, setEvidenceFilter] = useState<"all" | EvidenceKind>("all");
  const [filterByRoute, setFilterByRoute] = useState<boolean>(false);

  const selectedRoute: PolicyRoute =
    POLICY_ROUTES.find((r) => r.id === selectedRouteId) ?? POLICY_ROUTES[0];

  const filteredEvidence = VERIFIED_EVIDENCE.filter((item) => {
    if (evidenceFilter !== "all" && item.kind !== evidenceFilter) return false;
    if (filterByRoute && item.routeId !== selectedRouteId) return false;
    return true;
  });

  return (
    <section aria-labelledby="stage2-heading" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>2단계</span>
            <span aria-hidden="true">·</span>
            <span>사실 자료와 실제 당사자 목소리 확인</span>
          </div>
          <h1
            id="stage2-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-900"
          >
            노선 감축안이 바꾸는 한빛시의 하루
          </h1>
        </div>

        <button
          type="button"
          onClick={onGoToExplore}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>3단계: AI로 다양한 관점 탐색</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Two-Zone Sandbox Layout: Interactive Map Canvas (Left ~60%) + Evidence Deck (Right ~40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Interactive Bus Route Simulation */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                한빛시 노선망 변화 시뮬레이터
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                노선을 클릭하면 해당 지역의 이용자와 체감 변화를 확인할 수 있습니다.
              </p>
            </div>

            <div
              role="group"
              aria-label="시뮬레이션 시점 선택"
              className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start"
            >
              <button
                type="button"
                onClick={() => setSimMode("before")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  simMode === "before"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                현행 운영
              </button>
              <button
                type="button"
                onClick={() => setSimMode("after")}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  simMode === "after"
                    ? "bg-white text-sky-800 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                감축안 적용 후
              </button>
            </div>
          </div>

          {/* Interactive SVG Transit Map */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <svg
              viewBox="0 0 680 340"
              role="img"
              aria-label="한빛시 시내버스 4개 노선 비교 지도"
              className="w-full h-auto"
            >
              {/* Subtle District Grid */}
              <rect x="0" y="0" width="680" height="340" rx="10" fill="#F8FAFC" />
              <line x1="0" y1="170" x2="680" y2="170" stroke="#E2E8F0" strokeDasharray="4 4" />
              <line x1="340" y1="0" x2="340" y2="340" stroke="#E2E8F0" strokeDasharray="4 4" />

              {/* Zone Labels */}
              <text x="20" y="26" fill="#64748B" fontSize="11" fontWeight="500">
                북부 외곽 · 청산마을
              </text>
              <text x="485" y="26" fill="#64748B" fontSize="11" fontWeight="500">
                동부 제2산업단지
              </text>
              <text x="20" y="324" fill="#64748B" fontSize="11" fontWeight="500">
                남부 신도시 · 전통시장
              </text>
              <text x="310" y="152" fill="#475569" fontSize="11" fontWeight="600">
                한빛 도심권 (시청·역전)
              </text>

              {/* Route 104: North Outer Village -> Center */}
              <g
                onClick={() => setSelectedRouteId("route-104")}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedRouteId("route-104");
                }}
              >
                <path
                  d="M 90 72 Q 180 95 275 168"
                  fill="none"
                  stroke={
                    simMode === "after"
                      ? "#DC2626"
                      : selectedRouteId === "route-104"
                      ? "#0284C7"
                      : "#64748B"
                  }
                  strokeWidth={selectedRouteId === "route-104" ? 6 : 4}
                  strokeDasharray={simMode === "after" ? "7 6" : undefined}
                  strokeLinecap="round"
                />
                <circle
                  cx="90"
                  cy="72"
                  r="10"
                  fill={selectedRouteId === "route-104" ? "#0F172A" : "#FFFFFF"}
                  stroke={simMode === "after" ? "#DC2626" : "#0284C7"}
                  strokeWidth="3"
                />
                <rect
                  x="110"
                  y="48"
                  width="136"
                  height="26"
                  rx="6"
                  fill={selectedRouteId === "route-104" ? "#0F172A" : "#FFFFFF"}
                  stroke="#CBD5E1"
                />
                <text
                  x="119"
                  y="65"
                  fontSize="11"
                  fontWeight="600"
                  fill={selectedRouteId === "route-104" ? "#FFFFFF" : "#0F172A"}
                >
                  {simMode === "after" ? "104번 · 폐지 예정" : "104번 · 배차 35분"}
                </text>
              </g>

              {/* Route N22: East Industrial Complex -> Center */}
              <g
                onClick={() => setSelectedRouteId("route-n22")}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedRouteId("route-n22");
                }}
              >
                <path
                  d="M 575 88 Q 490 120 405 168"
                  fill="none"
                  stroke={
                    simMode === "after"
                      ? "#D97706"
                      : selectedRouteId === "route-n22"
                      ? "#0284C7"
                      : "#64748B"
                  }
                  strokeWidth={selectedRouteId === "route-n22" ? 6 : 4}
                  strokeDasharray={simMode === "after" ? "6 6" : undefined}
                  strokeLinecap="round"
                />
                <circle
                  cx="575"
                  cy="88"
                  r="10"
                  fill={selectedRouteId === "route-n22" ? "#0F172A" : "#FFFFFF"}
                  stroke={simMode === "after" ? "#D97706" : "#0284C7"}
                  strokeWidth="3"
                />
                <rect
                  x="430"
                  y="62"
                  width="135"
                  height="26"
                  rx="6"
                  fill={selectedRouteId === "route-n22" ? "#0F172A" : "#FFFFFF"}
                  stroke="#CBD5E1"
                />
                <text
                  x="439"
                  y="79"
                  fontSize="11"
                  fontWeight="600"
                  fill={selectedRouteId === "route-n22" ? "#FFFFFF" : "#0F172A"}
                >
                  {simMode === "after" ? "N22번 · 심야 중단" : "N22번 · 심야 40분"}
                </text>
              </g>

              {/* Route 208: South New Town -> Center */}
              <g
                onClick={() => setSelectedRouteId("route-208")}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedRouteId("route-208");
                }}
              >
                <path
                  d="M 135 278 Q 220 235 290 190"
                  fill="none"
                  stroke={
                    simMode === "after"
                      ? "#D97706"
                      : selectedRouteId === "route-208"
                      ? "#0284C7"
                      : "#64748B"
                  }
                  strokeWidth={selectedRouteId === "route-208" ? 6 : 4}
                  strokeDasharray={simMode === "after" ? "10 4" : undefined}
                  strokeLinecap="round"
                />
                <circle
                  cx="135"
                  cy="278"
                  r="10"
                  fill={selectedRouteId === "route-208" ? "#0F172A" : "#FFFFFF"}
                  stroke={simMode === "after" ? "#D97706" : "#0284C7"}
                  strokeWidth="3"
                />
                <rect
                  x="156"
                  y="265"
                  width="148"
                  height="26"
                  rx="6"
                  fill={selectedRouteId === "route-208" ? "#0F172A" : "#FFFFFF"}
                  stroke="#CBD5E1"
                />
                <text
                  x="165"
                  y="282"
                  fontSize="11"
                  fontWeight="600"
                  fill={selectedRouteId === "route-208" ? "#FFFFFF" : "#0F172A"}
                >
                  {simMode === "after" ? "208번 · 20→45분 확대" : "208번 · 배차 20분"}
                </text>
              </g>

              {/* Route A: Central Trunk Loop */}
              <g
                onClick={() => setSelectedRouteId("route-a")}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setSelectedRouteId("route-a");
                }}
              >
                <rect
                  x="265"
                  y="162"
                  width="155"
                  height="58"
                  rx="29"
                  fill="#E0F2FE"
                  fillOpacity="0.65"
                  stroke={simMode === "after" ? "#0284C7" : "#0369A1"}
                  strokeWidth={simMode === "after" ? 7 : 4}
                />
                <circle cx="290" cy="191" r="7" fill="#0284C7" />
                <circle cx="395" cy="191" r="7" fill="#0284C7" />
                <rect
                  x="270"
                  y="230"
                  width="145"
                  height="26"
                  rx="6"
                  fill={selectedRouteId === "route-a" ? "#0F172A" : "#FFFFFF"}
                  stroke="#0284C7"
                />
                <text
                  x="279"
                  y="247"
                  fontSize="11"
                  fontWeight="600"
                  fill={selectedRouteId === "route-a" ? "#FFFFFF" : "#0369A1"}
                >
                  {simMode === "after" ? "간선 A · 15→8분 단축" : "간선 A · 배차 15분"}
                </text>
              </g>
            </svg>

            {/* Route Quick Selector Tabs */}
            <div className="mt-4 flex flex-wrap gap-2">
              {POLICY_ROUTES.map((route) => {
                const active = route.id === selectedRouteId;
                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() => setSelectedRouteId(route.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {route.code} ({route.statusAfter})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Route Detail Panel */}
          <div className="border border-slate-200 rounded-xl p-5 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs text-slate-500">{selectedRoute.zoneLabel}</span>
                <h3 className="text-lg font-semibold text-slate-900">
                  {selectedRoute.code} — {selectedRoute.name}
                </h3>
              </div>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                  selectedRoute.statusAfter === "배차 단축"
                    ? "bg-sky-50 text-sky-800 border border-sky-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                개편 후: {selectedRoute.statusAfter}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-slate-500">일평균 탑승객</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {selectedRoute.dailyRiders.toLocaleString()}명
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">배차 간격 비교</div>
                <div className="mt-0.5 font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {selectedRoute.intervalBeforeMin}분 →{" "}
                  {selectedRoute.intervalAfterMin === null
                    ? "운행 중단"
                    : `${selectedRoute.intervalAfterMin}분`}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">연간 운행 수지</div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                  {selectedRoute.annualBalanceLabel}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-sm">
              <p className="text-slate-600">
                <strong className="font-semibold text-slate-800">주 이용자:</strong>{" "}
                {selectedRoute.primaryUsers}
              </p>
              <p className="text-slate-700 leading-relaxed">{selectedRoute.impactSummary}</p>
            </div>
          </div>
        </div>

        {/* Right Zone: Verified Facts & Real Voices Deck */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              실제 사실 자료 · 당사자 목소리
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              중요한 자료를 고정(북마크)해 두면 4단계에서 AI 가상 관점과 직접 대조할 수 있습니다.
            </p>
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              {[
                { id: "all", label: "전체" },
                { id: "fact", label: "공식 사실" },
                { id: "voice", label: "당사자 목소리" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEvidenceFilter(tab.id as "all" | EvidenceKind)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    evidenceFilter === tab.id
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setFilterByRoute((prev) => !prev)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                filterByRoute
                  ? "bg-sky-50 border-sky-200 text-sky-800"
                  : "bg-white border-slate-200 text-slate-600 hover:text-slate-900"
              }`}
            >
              {filterByRoute ? `${selectedRoute.code} 자료만` : "모든 노선 보기"}
            </button>
          </div>

          {/* Evidence List */}
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredEvidence.length === 0 ? (
              <div className="p-6 text-center bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-500">
                선택한 조건에 맞는 자료가 없습니다. 필터를 조정해 보세요.
              </div>
            ) : (
              filteredEvidence.map((item) => {
                const isPinned = pinnedEvidenceIds.includes(item.id);
                const isFact = item.kind === "fact";
                return (
                  <article
                    key={item.id}
                    className="border border-slate-200 rounded-lg p-4 bg-slate-50/60 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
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
                          {isFact ? "공식 통계 · 사실" : "실제 당사자 목소리"}
                        </span>
                        <span className="text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-normal text-slate-500">{item.dateLabel}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onTogglePinEvidence(item.id)}
                        aria-pressed={isPinned}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                          isPinned
                            ? "bg-emerald-700 text-white border-emerald-700"
                            : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {isPinned ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>고정됨</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>자료 고정</span>
                          </>
                        )}
                      </button>
                    </div>

                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500">{item.sourceLabel}</p>

                    <p className="text-sm text-slate-700 leading-relaxed">{item.quoteOrData}</p>

                    {item.metricHighlight && (
                      <div className="pt-1 text-xs font-mono font-medium text-slate-800 tabular-nums">
                        핵심 수치: {item.metricHighlight}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
