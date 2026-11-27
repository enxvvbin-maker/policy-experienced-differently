import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Lightbulb,
  MessageCircle,
  Send,
  Share2,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import type {
  FinalReflection,
  InitialJudgment,
  SharedPerspectivePost,
  StanceChange,
} from "../types/lesson";

interface ClassroomShareStageProps {
  roomCode: string;
  onChangeRoomCode: (nextCode: string) => void;
  studentId: string;
  studentName: string;
  onChangeStudentName: (name: string) => void;
  judgment: InitialJudgment;
  reflection: FinalReflection;
  defaultStakeholderHint: string;
}

type PostFilter = "all" | "찬성" | "반대" | "evolved";

const CHANGE_LABEL: Record<StanceChange, string> = {
  "": "",
  maintained: "초기 판단 유지",
  refined: "조건·보완책 추가",
  changed: "초기 판단 수정",
};

export function ClassroomShareStage({
  roomCode,
  onChangeRoomCode,
  studentId,
  studentName,
  onChangeStudentName,
  judgment,
  reflection,
  defaultStakeholderHint,
}: ClassroomShareStageProps) {
  const [roomInput, setRoomInput] = useState(roomCode);
  const [posts, setPosts] = useState<SharedPerspectivePost[]>([]);
  const [onlineCount, setOnlineCount] = useState<number>(1);
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const [filter, setFilter] = useState<PostFilter>("all");
  const [keyStakeholder, setKeyStakeholder] = useState<string>(defaultStakeholderHint);
  const [summaryInput, setSummaryInput] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replySubmittingId, setReplySubmittingId] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setRoomInput(roomCode);
  }, [roomCode]);

  const fetchRoomState = useCallback(async (code: string) => {
    try {
      const res = await fetch(`/api/classroom/${encodeURIComponent(code)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.posts)) {
        setPosts(data.posts);
      }
      if (typeof data.onlineCount === "number") {
        setOnlineCount(data.onlineCount);
      }
    } catch {
      // Handled via connection banner
    }
  }, []);

  useEffect(() => {
    let disposed = false;
    let attempt = 0;

    function connect() {
      if (disposed) return;
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws/classroom?room=${encodeURIComponent(
        roomCode
      )}`;
      const socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        if (disposed) return;
        attempt = 0;
        setWsConnected(true);
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "room:init") {
            if (Array.isArray(msg.posts)) setPosts(msg.posts);
            if (typeof msg.onlineCount === "number") setOnlineCount(msg.onlineCount);
          } else if (msg.type === "room:presence") {
            if (typeof msg.onlineCount === "number") setOnlineCount(msg.onlineCount);
          } else if (msg.type === "post:created" && msg.post) {
            setPosts((prev) => {
              if (prev.some((p) => p.id === msg.post.id)) return prev;
              return [msg.post, ...prev];
            });
          } else if (msg.type === "post:updated" && msg.post) {
            setPosts((prev) =>
              prev.map((p) => (p.id === msg.post.id ? msg.post : p))
            );
          }
        } catch {
          // Ignore malformed frame
        }
      };

      socket.onclose = () => {
        if (disposed) return;
        setWsConnected(false);
        const delay = Math.min(5000, 800 * Math.pow(1.5, attempt));
        attempt += 1;
        reconnectTimerRef.current = window.setTimeout(() => {
          fetchRoomState(roomCode);
          connect();
        }, delay);
      };
    }

    fetchRoomState(roomCode);
    connect();

    return () => {
      disposed = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [roomCode, fetchRoomState]);

  function handleRoomSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalized = roomInput
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9가-힣_-]/g, "")
      .slice(0, 24);
    if (!normalized) return;
    onChangeRoomCode(normalized);
  }

  async function handleCopyRoomLink() {
    const url = new URL(window.location.href);
    url.searchParams.set("room", roomCode);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  function handlePullFromReflection() {
    const parts = [
      reflection.differentExperiencesNote.trim(),
      reflection.revisedPosition.trim(),
    ].filter(Boolean);
    if (parts.length > 0) {
      setSummaryInput(parts.join(" / "));
    } else if (judgment.reason.trim()) {
      setSummaryInput(judgment.reason.trim());
    }
  }

  async function handleSharePost(e: React.FormEvent) {
    e.preventDefault();
    if (!studentName.trim() || !summaryInput.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    const postId = `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    try {
      const res = await fetch(`/api/classroom/${encodeURIComponent(roomCode)}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: postId,
          authorId: studentId,
          authorName: studentName.trim(),
          initialStance: judgment.stance,
          initialReason: judgment.reason.trim(),
          stanceChange: reflection.stanceChange,
          keyStakeholder: keyStakeholder.trim(),
          perspectiveSummary: summaryInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "관점을 올리지 못했습니다.");
      }
      if (data.post) {
        setPosts((prev) => {
          if (prev.some((p) => p.id === data.post.id)) return prev;
          return [data.post, ...prev];
        });
      }
      setSummaryInput("");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "공유 중 오류가 발생했습니다."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleBroadened(postId: string) {
    try {
      const res = await fetch(
        `/api/classroom/${encodeURIComponent(roomCode)}/posts/${encodeURIComponent(
          postId
        )}/upvote`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ voterId: studentId }),
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.post) {
        setPosts((prev) =>
          prev.map((p) => (p.id === data.post.id ? data.post : p))
        );
      }
    } catch {
      // Ignore transient network errors
    }
  }

  async function handleSendReply(postId: string) {
    const draft = (replyDrafts[postId] ?? "").trim();
    const author = studentName.trim() || "익명 친구";
    if (!draft || replySubmittingId === postId) return;

    setReplySubmittingId(postId);
    const replyId = `reply-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    try {
      const res = await fetch(
        `/api/classroom/${encodeURIComponent(roomCode)}/posts/${encodeURIComponent(
          postId
        )}/replies`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: replyId,
            authorId: studentId,
            authorName: author,
            message: draft,
          }),
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.post) {
        setPosts((prev) =>
          prev.map((p) => (p.id === data.post.id ? data.post : p))
        );
      }
      setReplyDrafts((prev) => ({ ...prev, [postId]: "" }));
    } finally {
      setReplySubmittingId(null);
    }
  }

  const proCount = posts.filter((p) => p.initialStance === "찬성").length;
  const conCount = posts.filter((p) => p.initialStance === "반대").length;
  const evolvedCount = posts.filter(
    (p) => p.stanceChange === "refined" || p.stanceChange === "changed"
  ).length;

  const filteredPosts = posts.filter((post) => {
    if (filter === "찬성") return post.initialStance === "찬성";
    if (filter === "반대") return post.initialStance === "반대";
    if (filter === "evolved") {
      return post.stanceChange === "refined" || post.stanceChange === "changed";
    }
    return true;
  });

  return (
    <section aria-labelledby="stage5-heading" className="space-y-6">
      {/* Header + Room Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>5단계</span>
            <span aria-hidden="true">·</span>
            <span>우리 반 관점 광장</span>
          </div>
          <h1
            id="stage5-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-900"
          >
            서로의 관점을 확인하고 시선 넓히기
          </h1>
        </div>

        {/* Classroom Room Bar */}
        <div className="flex flex-wrap items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            {wsConnected ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            )}
            <span>{wsConnected ? "실시간 동기화" : "연결 중"}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <Users className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span className="tabular-nums">접속 {onlineCount}명</span>
          </div>

          <form onSubmit={handleRoomSubmit} className="flex items-center gap-1.5">
            <label htmlFor="room-code-input" className="sr-only">
              학급 방 코드
            </label>
            <input
              id="room-code-input"
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="학급 코드"
              className="w-28 px-2.5 py-1 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md focus:border-sky-600 focus:outline-none"
            />
            <button
              type="submit"
              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 whitespace-nowrap shrink-0"
            >
              방 이동
            </button>
          </form>

          <button
            type="button"
            onClick={handleCopyRoomLink}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-sky-800 bg-sky-50 border border-sky-200 rounded-md hover:bg-sky-100 whitespace-nowrap shrink-0"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>링크 복사됨</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>반 초대 링크</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4-Column Class Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">공유된 친구 관점</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {posts.length}건
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">초기 판단: 찬성</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-sky-800 tabular-nums">
            {proCount}명
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">초기 판단: 반대</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {conCount}명
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">탐구 후 보완·수정</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-emerald-800 tabular-nums">
            {evolvedCount}명
          </div>
        </div>
      </div>

      {/* Main Split: Left Composer + Right Live Peer Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Share My Perspective Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              내 관점을 친구들에게 공유하기
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              1~4단계에서 정리한 나의 생각 중 친구들과 나누고 싶은 내용을 올려 주세요.
            </p>
          </div>

          <form onSubmit={handleSharePost} className="space-y-4">
            <div>
              <label
                htmlFor="student-name-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                내 이름 또는 모둠명
              </label>
              <input
                id="student-name-input"
                type="text"
                value={studentName}
                onChange={(e) => onChangeStudentName(e.target.value)}
                placeholder="예: 김민준 (또는 3모둠)"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 text-xs space-y-1 text-slate-700">
              <div className="font-semibold text-slate-800">함께 공유될 나의 흐름</div>
              <div>
                초기 판단:{" "}
                {judgment.stance
                  ? `${judgment.stance} (${judgment.reason || "이유 미입력"})`
                  : "1단계 미작성"}
              </div>
              <div>
                탐구 후 변화:{" "}
                {reflection.stanceChange
                  ? CHANGE_LABEL[reflection.stanceChange]
                  : "4단계 미선택"}
              </div>
            </div>

            <div>
              <label
                htmlFor="key-stakeholder-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                가장 새롭게 다가온 이해관계자나 실제 자료
              </label>
              <input
                id="key-stakeholder-input"
                type="text"
                value={keyStakeholder}
                onChange={(e) => setKeyStakeholder(e.target.value)}
                placeholder="예: 제2공단 야간 미화원 박정호 님 인터뷰"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="perspective-summary-input"
                  className="text-xs font-semibold text-slate-700"
                >
                  친구들에게 전하는 나의 관점
                </label>
                <button
                  type="button"
                  onClick={handlePullFromReflection}
                  className="text-xs font-medium text-sky-700 hover:text-sky-800 underline underline-offset-2"
                >
                  4단계 성찰 불러오기
                </button>
              </div>
              <textarea
                id="perspective-summary-input"
                rows={4}
                value={summaryInput}
                onChange={(e) => setSummaryInput(e.target.value)}
                placeholder="같은 노선 감축안을 보더라도 왜 사람마다 다르게 느끼는지, 또는 내가 생각한 해결 방향을 적어 보세요."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs text-red-700">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !studentName.trim() || !summaryInput.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-500 transition-colors"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>{isSubmitting ? "공유 중..." : "우리 반 보드에 관점 올리기"}</span>
            </button>
          </form>
        </div>

        {/* Right: Live Classmate Perspective Feed */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                친구들의 관점 보드 ({roomCode})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                나와 다른 생각을 가진 친구의 이유를 읽고 질문이나 공감을 남겨 보세요.
              </p>
            </div>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start">
              {(
                [
                  { id: "all", label: "전체" },
                  { id: "찬성", label: "초기 찬성" },
                  { id: "반대", label: "초기 반대" },
                  { id: "evolved", label: "보완·수정" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    filter === tab.id
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <p className="text-sm font-medium text-slate-800">
                {posts.length === 0
                  ? `아직 '${roomCode}' 방에 공유된 관점이 없습니다.`
                  : "선택한 조건에 해당하는 친구의 관점이 없습니다."}
              </p>
              <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                왼쪽에서 내 관점을 먼저 올리거나, 상단의 ‘반 초대 링크’를 친구들과 공유해 서로의 시선을 실시간으로 모아 보세요.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const hasVoted = post.broadenedVoterIds.includes(studentId);
                const replyValue = replyDrafts[post.id] ?? "";
                return (
                  <article
                    key={post.id}
                    className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-3.5"
                  >
                    {/* Unboxed Metadata Line */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                        <span className="text-sm font-semibold text-slate-900">
                          {post.authorName}
                        </span>
                        {post.initialStance && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-sky-800">
                              초기 {post.initialStance}
                            </span>
                          </>
                        )}
                        {post.stanceChange && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-emerald-800">
                              {CHANGE_LABEL[post.stanceChange]}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums text-slate-400">
                          {post.createdAt}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleBroadened(post.id)}
                        aria-pressed={hasVoted}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          hasVoted
                            ? "bg-amber-50 border-amber-300 text-amber-900"
                            : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>새로운 시선 발견</span>
                        <span className="font-mono tabular-nums">
                          {post.broadenedVoterIds.length}
                        </span>
                      </button>
                    </div>

                    {post.keyStakeholder && (
                      <div className="text-xs text-slate-600">
                        <strong className="font-semibold text-slate-800">
                          주목한 시선/자료:
                        </strong>{" "}
                        {post.keyStakeholder}
                      </div>
                    )}

                    <p className="text-sm text-slate-900 leading-relaxed">
                      {post.perspectiveSummary}
                    </p>

                    {post.initialReason && (
                      <div className="text-xs text-slate-500">
                        처음 적었던 이유: “{post.initialReason}”
                      </div>
                    )}

                    {/* Peer Replies */}
                    <div className="pt-3 border-t border-slate-200/80 space-y-2.5">
                      {post.replies.length > 0 && (
                        <div className="space-y-2">
                          {post.replies.map((reply) => (
                            <div
                              key={reply.id}
                              className="bg-white border border-slate-200/80 rounded-lg px-3.5 py-2.5 text-xs"
                            >
                              <div className="flex items-center gap-2 text-slate-500 mb-0.5">
                                <span className="font-semibold text-slate-800">
                                  {reply.authorName}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{reply.createdAt}</span>
                              </div>
                              <p className="text-slate-700 leading-relaxed">
                                {reply.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSendReply(post.id);
                        }}
                        className="flex items-center gap-2"
                      >
                        <MessageCircle
                          className="w-4 h-4 text-slate-400 shrink-0"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={replyValue}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          placeholder={
                            studentName.trim()
                              ? `${studentName.trim()} 이름으로 질문이나 생각 남기기...`
                              : "친구에게 묻고 싶은 점이나 내 생각을 남겨 보세요..."
                          }
                          className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:border-sky-600 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={
                            !replyValue.trim() || replySubmittingId === post.id
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:bg-slate-300 disabled:text-slate-500 whitespace-nowrap shrink-0"
                        >
                          <Send className="w-3 h-3" aria-hidden="true" />
                          <span>남기기</span>
                        </button>
                      </form>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
