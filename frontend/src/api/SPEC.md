# api — 백엔드 통신 레이어

## 역할

FastAPI 백엔드와의 HTTP/SSE 통신을 담당한다.
TanStack Query로 서버 상태를 관리하고, SSE로 LLM 스트리밍 응답을 수신한다.

---

## 파일 목록

```
src/api/
├── client.ts          # fetch 기본 설정 (base URL, 공통 헤더)
├── analyze.ts         # 프로젝트 분석 API
├── world.ts           # 게임 월드 조회 API
├── npc.ts             # NPC 설명 스트리밍 + 대화 API
└── quest.ts           # 퀘스트 생성/조회/제출/진행 API
```

---

## 공통 설정 (`client.ts`)

```ts
export const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}
```

---

## analyze.ts

### 엔드포인트

`POST /analyze` — 프로젝트 경로를 분석하고 게임 월드를 반환

```ts
interface AnalyzeRequest {
  project_path: string;
}

interface AnalyzeResponse {
  world_name: string;
  regions: Region[];
}

export async function analyzeProject(projectPath: string): Promise<AnalyzeResponse>;
```

### TanStack Query 훅

```ts
export function useAnalyze(): UseMutationResult<AnalyzeResponse, Error, string>;
```

---

## world.ts

### 엔드포인트

`GET /world` — 현재 로드된 게임 월드 반환

```ts
export async function getWorld(): Promise<GameWorld>;
export function useWorld(): UseQueryResult<GameWorld>;
```

### 타입

```ts
interface Building {
  id: string;
  name: string;
  emoji: string;
  file_path: string;
  type: string;
  classes: string[];
  functions: string[];
}

interface Region {
  id: string;
  name: string;
  level: string;       // "Country" | "Kingdom" | "City" | "District" | "Village"
  emoji: string;
  path: string;
  depth: number;
  buildings: Building[];
  npc_name: string;
  children: string[];  // 하위 Region path 목록
}

interface GameWorld {
  world_name: string;
  regions: Region[];
}
```

---

## npc.ts

### NPC 설명 스트리밍 (SSE)

`GET /npc/{region_id}/description`

```ts
// EventSource가 아닌 fetch + ReadableStream으로 구현 (POST body 필요 없으므로 EventSource 사용 가능)
export function streamNPCDescription(
  regionId: string,
  onChunk: (text: string) => void,
  onDone: () => void,
): () => void;  // returns cleanup function (abort)
```

구현 방식:
- `fetch` + `response.body.getReader()` 로 청크 수신
- UTF-8 디코딩 후 `onChunk` 콜백 호출

### NPC 대화

`POST /npc/{region_id}/chat`

```ts
interface ChatRequest {
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
}

interface ChatResponse {
  reply: string;
}

export async function chatWithNPC(regionId: string, req: ChatRequest): Promise<ChatResponse>;
export function useNPCChat(regionId: string): UseMutationResult<ChatResponse, Error, ChatRequest>;
```

---

## quest.ts

### 엔드포인트

| 함수 | 메서드 | 경로 |
|------|--------|------|
| `generateQuests()` | POST | `/quest/generate` |
| `getQuests()` | GET | `/quest/list` |
| `submitQuest(id, answer)` | POST | `/quest/{id}/submit` |
| `getProgress()` | GET | `/quest/progress` |

### 타입

```ts
interface Quest {
  id: string;
  type: "Beginner" | "Exploration" | "Structure";
  title: string;
  description: string;
  target: { type: string; name: string; file_path?: string };
  xp_reward: number;
  status: "incomplete" | "complete";
}

interface ValidationResult {
  is_correct: boolean;
  xp_gained: number;
  total_xp: number;
  feedback: string;
}

interface UserProgress {
  total_xp: number;
  completed_quests: string[];
  incomplete_quests: string[];
}
```

---

## 환경 변수

```
VITE_API_URL=http://localhost:8000   # 백엔드 주소 (기본값)
```

`frontend/.env.local`에 설정한다.
