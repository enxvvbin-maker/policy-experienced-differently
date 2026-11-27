import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { WebSocketServer, WebSocket } from "ws";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const DATA_DIR = path.resolve(__dirname, "data");
const ROOMS_FILE = path.join(DATA_DIR, "classroom-rooms.json");

interface HistoryTurn {
  question: string;
  firstPersonVoice: string;
}

interface ExploreRequestBody {
  stakeholderRole?: string;
  stakeholderContext?: string;
  question?: string;
  history?: HistoryTurn[];
}

interface PeerReplyRecord {
  id: string;
  authorId: string;
  authorName: string;
  message: string;
  createdAt: string;
}

interface SharedPerspectivePostRecord {
  id: string;
  authorId: string;
  authorName: string;
  initialStance: "찬성" | "반대" | "";
  initialReason: string;
  stanceChange: "maintained" | "refined" | "changed" | "";
  keyStakeholder: string;
  perspectiveSummary: string;
  broadenedVoterIds: string[];
  replies: PeerReplyRecord[];
  createdAt: string;
}

type RoomsStore = Record<string, SharedPerspectivePostRecord[]>;

function normalizeRoomCode(raw?: string): string {
  const cleaned = (raw ?? "HANBIT-1")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9가-힣_-]/g, "")
    .slice(0, 24);
  return cleaned || "HANBIT-1";
}

function loadRoomsFromDisk(): RoomsStore {
  try {
    if (!fs.existsSync(ROOMS_FILE)) {
      return {};
    }
    const raw = fs.readFileSync(ROOMS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as RoomsStore;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveRoomsToDisk(store: RoomsStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ROOMS_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Non-fatal if filesystem is read-only
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY가 설정되지 않았습니다. Settings > Secrets에서 API 키를 확인해 주세요."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws/classroom" });

  const roomsStore: RoomsStore = loadRoomsFromDisk();
  const roomSockets = new Map<string, Set<WebSocket>>();

  function getRoomPosts(roomCode: string): SharedPerspectivePostRecord[] {
    if (!roomsStore[roomCode]) {
      roomsStore[roomCode] = [];
    }
    return roomsStore[roomCode];
  }

  function getOnlineCount(roomCode: string): number {
    const clients = roomSockets.get(roomCode);
    if (!clients) return 0;
    let active = 0;
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        active += 1;
      }
    }
    return active;
  }

  function broadcastToRoom(roomCode: string, payload: unknown): void {
    const clients = roomSockets.get(roomCode);
    if (!clients) return;
    const encoded = JSON.stringify(payload);
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(encoded);
      }
    }
  }

  wss.on("connection", (ws: WebSocket, req: http.IncomingMessage) => {
    const reqUrl = new URL(req.url ?? "/", "http://localhost");
    const roomCode = normalizeRoomCode(reqUrl.searchParams.get("room") ?? undefined);

    if (!roomSockets.has(roomCode)) {
      roomSockets.set(roomCode, new Set());
    }
    roomSockets.get(roomCode)!.add(ws);

    const posts = getRoomPosts(roomCode);
    ws.send(
      JSON.stringify({
        type: "room:init",
        roomCode,
        posts,
        onlineCount: getOnlineCount(roomCode),
      })
    );

    broadcastToRoom(roomCode, {
      type: "room:presence",
      roomCode,
      onlineCount: getOnlineCount(roomCode),
    });

    ws.on("close", () => {
      const clients = roomSockets.get(roomCode);
      if (clients) {
        clients.delete(ws);
        if (clients.size === 0) {
          roomSockets.delete(roomCode);
        } else {
          broadcastToRoom(roomCode, {
            type: "room:presence",
            roomCode,
            onlineCount: getOnlineCount(roomCode),
          });
        }
      }
    });
  });

  // --- Shared Classroom Perspective Board REST API ---
  app.get("/api/classroom/:roomCode", (req: Request, res: Response) => {
    const rawRoom = Array.isArray(req.params.roomCode)
      ? req.params.roomCode[0]
      : req.params.roomCode;
    const roomCode = normalizeRoomCode(rawRoom);
    res.json({
      roomCode,
      posts: getRoomPosts(roomCode),
      onlineCount: getOnlineCount(roomCode),
    });
  });

  app.post("/api/classroom/:roomCode/posts", (req: Request, res: Response) => {
    const rawRoom = Array.isArray(req.params.roomCode)
      ? req.params.roomCode[0]
      : req.params.roomCode;
    const roomCode = normalizeRoomCode(rawRoom);
    const body = (req.body ?? {}) as Partial<SharedPerspectivePostRecord>;

    const authorName = (body.authorName ?? "").trim().slice(0, 30);
    const authorId = (body.authorId ?? "").trim();
    const perspectiveSummary = (body.perspectiveSummary ?? "").trim().slice(0, 600);
    const keyStakeholder = (body.keyStakeholder ?? "").trim().slice(0, 80);

    if (!authorName || !perspectiveSummary) {
      res.status(400).json({ error: "이름과 공유할 관점 내용을 모두 입력해 주세요." });
      return;
    }

    const posts = getRoomPosts(roomCode);
    const postId =
      (body.id ?? "").trim() ||
      `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const existing = posts.find((p) => p.id === postId);
    if (existing) {
      res.json({ post: existing });
      return;
    }

    const newPost: SharedPerspectivePostRecord = {
      id: postId,
      authorId: authorId || `anon-${Date.now()}`,
      authorName,
      initialStance:
        body.initialStance === "찬성" || body.initialStance === "반대"
          ? body.initialStance
          : "",
      initialReason: (body.initialReason ?? "").trim().slice(0, 300),
      stanceChange:
        body.stanceChange === "maintained" ||
        body.stanceChange === "refined" ||
        body.stanceChange === "changed"
          ? body.stanceChange
          : "",
      keyStakeholder,
      perspectiveSummary,
      broadenedVoterIds: [],
      replies: [],
      createdAt: new Date().toLocaleTimeString("ko-KR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    posts.unshift(newPost);
    saveRoomsToDisk(roomsStore);
    broadcastToRoom(roomCode, { type: "post:created", roomCode, post: newPost });
    res.status(201).json({ post: newPost });
  });

  app.post(
    "/api/classroom/:roomCode/posts/:postId/upvote",
    (req: Request, res: Response) => {
      const rawRoom = Array.isArray(req.params.roomCode)
        ? req.params.roomCode[0]
        : req.params.roomCode;
      const roomCode = normalizeRoomCode(rawRoom);
      const postId = Array.isArray(req.params.postId)
        ? req.params.postId[0]
        : req.params.postId;
      const voterId = String((req.body as { voterId?: string })?.voterId ?? "").trim();

      if (!voterId) {
        res.status(400).json({ error: "참여자 식별 정보가 필요합니다." });
        return;
      }

      const posts = getRoomPosts(roomCode);
      const target = posts.find((p) => p.id === postId);
      if (!target) {
        res.status(404).json({ error: "해당 관점 카드를 찾을 수 없습니다." });
        return;
      }

      const already = target.broadenedVoterIds.includes(voterId);
      if (already) {
        target.broadenedVoterIds = target.broadenedVoterIds.filter(
          (id) => id !== voterId
        );
      } else {
        target.broadenedVoterIds.push(voterId);
      }

      saveRoomsToDisk(roomsStore);
      broadcastToRoom(roomCode, { type: "post:updated", roomCode, post: target });
      res.json({ post: target });
    }
  );

  app.post(
    "/api/classroom/:roomCode/posts/:postId/replies",
    (req: Request, res: Response) => {
      const rawRoom = Array.isArray(req.params.roomCode)
        ? req.params.roomCode[0]
        : req.params.roomCode;
      const roomCode = normalizeRoomCode(rawRoom);
      const postId = Array.isArray(req.params.postId)
        ? req.params.postId[0]
        : req.params.postId;
      const body = (req.body ?? {}) as Partial<PeerReplyRecord>;

      const authorName = (body.authorName ?? "").trim().slice(0, 30);
      const authorId = (body.authorId ?? "").trim();
      const message = (body.message ?? "").trim().slice(0, 400);

      if (!authorName || !message) {
        res.status(400).json({ error: "이름과 댓글 내용을 입력해 주세요." });
        return;
      }

      const posts = getRoomPosts(roomCode);
      const target = posts.find((p) => p.id === postId);
      if (!target) {
        res.status(404).json({ error: "해당 관점 카드를 찾을 수 없습니다." });
        return;
      }

      const replyId =
        (body.id ?? "").trim() ||
        `reply-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (!target.replies.some((r) => r.id === replyId)) {
        target.replies.push({
          id: replyId,
          authorId: authorId || `anon-${Date.now()}`,
          authorName,
          message,
          createdAt: new Date().toLocaleTimeString("ko-KR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
        saveRoomsToDisk(roomsStore);
        broadcastToRoom(roomCode, { type: "post:updated", roomCode, post: target });
      }

      res.status(201).json({ post: target });
    }
  );

  // --- Gemini AI Virtual Stakeholder Exploration Endpoint ---
  app.post("/api/explore-perspective", async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as ExploreRequestBody;
      const stakeholderRole = (body.stakeholderRole ?? "").trim();
      const stakeholderContext = (body.stakeholderContext ?? "").trim();
      const question = (body.question ?? "").trim();
      const history = Array.isArray(body.history) ? body.history.slice(-4) : [];

      if (!stakeholderRole || !question) {
        res.status(400).json({
          error: "이해관계자 역할과 질문을 모두 입력해 주세요.",
        });
        return;
      }

      const ai = getGeminiClient();

      const policyContext = [
        "정책 안건: 한빛시 '시내버스 비수익·심야 3개 노선 감축 및 도심 간선 집중 배차안'",
        "- 주요 변경 1: 외곽 청산마을 지선 104번 폐지 (기존 일평균 310명 이용, 첫차 06:05 / 막차 22:10)",
        "- 주요 변경 2: 제2산업단지 심야 N22번 23:30 이후 운행 중단 (기존 심야 일평균 190명 이용)",
        "- 주요 변경 3: 남부 신도시 208번 배차 간격 20분에서 45분으로 확대",
        "- 주요 변경 4: 도심 순환 간선 A 노선 배차 간격 15분에서 8분으로 단축 (일평균 18,400명 이용)",
        "- 시 재정 예측: 연간 적자 보전액 48억 원 중 약 14억 원 절감 기대, 간선 출퇴근 혼잡도 약 18% 완화 예상",
      ].join("\n");

      const priorTurnsText =
        history.length > 0
          ? history
              .map(
                (turn, idx) =>
                  `[이전 질문 ${idx + 1}] ${turn.question}\n[이전 가상 진술 ${idx + 1}] ${turn.firstPersonVoice}`
              )
              .join("\n\n")
          : "없음 (첫 번째 질문)";

      const prompt = [
        policyContext,
        "",
        `탐색 대상 이해관계자: ${stakeholderRole}`,
        stakeholderContext ? `배경 설명: ${stakeholderContext}` : "",
        "",
        `이전 대화 맥락:\n${priorTurnsText}`,
        "",
        `학생의 질문: "${question}"`,
      ]
        .filter(Boolean)
        .join("\n");

      const systemInstruction = [
        "당신은 한국 중·고등학교 사회과 수업에서 '같은 정책도 사람마다 다르게 경험할 수 있음'을 탐구할 수 있도록 돕는 가상 이해관계자 관점 시뮬레이터입니다.",
        "중요 원칙:",
        "1. 당신은 실제 인물이 아니라 AI가 가상으로 재구성한 관점을 말하고 있습니다. 실제 통계나 존재하지 않는 구체적 수치·기관명을 사실인 것처럼 새로 지어내지 마세요.",
        "2. 학생이 어느 쪽(찬성/반대) 입장인지 알 수 없으며, 학생을 특정 결론으로 설득하거나 훈계하지 마세요. 오직 지정된 이해관계자가 일상에서 이 정책을 어떻게 경험할지 입체적으로 보여주세요.",
        "3. firstPersonVoice: 해당 이해관계자의 시선과 말투로 2~4문장의 자연스러운 1인칭 가상 진술을 작성하세요.",
        "4. coreConcern: 이 이해관계자가 정책에서 가장 민감하게 느끼는 핵심 가치나 생활상의 변화 1가지를 짧게 요약하세요.",
        "5. assumptionsMadeByAI: 학생이 비판적으로 검토할 수 있도록, 방금 AI가 가상 진술을 만들면서 임의로 가정했거나 일반화한 부분(실제 현장과 다를 수 있는 점)을 솔직하고 구체적으로 1~2문장으로 밝히세요.",
        "6. suggestedVerificationQuestion: 학생이 실제 행정 자료나 실제 당사자에게 직접 확인해 볼 만한 검증 질문 1개를 제안하세요.",
        "모든 응답은 자연스럽고 정확한 한국어로 작성하세요.",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              firstPersonVoice: {
                type: Type.STRING,
                description: "이해관계자 시선의 1인칭 가상 진술 (2~4문장)",
              },
              coreConcern: {
                type: Type.STRING,
                description: "이 이해관계자가 가장 중요하게 여기는 가치나 생활 변화 요약",
              },
              assumptionsMadeByAI: {
                type: Type.STRING,
                description: "AI가 가상 응답을 구성하며 추론하거나 일반화한 전제 (검증 필요 포인트)",
              },
              suggestedVerificationQuestion: {
                type: Type.STRING,
                description: "실제 사실 자료나 당사자에게 확인해 볼 질문 1개",
              },
            },
            required: [
              "firstPersonVoice",
              "coreConcern",
              "assumptionsMadeByAI",
              "suggestedVerificationQuestion",
            ],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        res.status(502).json({
          error: "AI 응답이 비어 있습니다. 잠시 후 다시 시도해 주세요.",
        });
        return;
      }

      let parsed: {
        firstPersonVoice?: string;
        coreConcern?: string;
        assumptionsMadeByAI?: string;
        suggestedVerificationQuestion?: string;
      };

      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.status(502).json({
          error: "AI 응답 형식을 해석하지 못했습니다. 다시 시도해 주세요.",
        });
        return;
      }

      res.json({
        firstPersonVoice: parsed.firstPersonVoice ?? "",
        coreConcern: parsed.coreConcern ?? "",
        assumptionsMadeByAI: parsed.assumptionsMadeByAI ?? "",
        suggestedVerificationQuestion: parsed.suggestedVerificationQuestion ?? "",
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "AI 관점 탐색 요청 중 오류가 발생했습니다.";
      const status =
        message.includes("API_KEY_INVALID") ||
        message.includes("PERMISSION_DENIED") ||
        message.includes("403")
          ? 403
          : message.includes("RESOURCE_EXHAUSTED") || message.includes("429")
          ? 429
          : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
