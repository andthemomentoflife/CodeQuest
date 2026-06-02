# pages — 화면 단위 컴포넌트

## 역할

사용자에게 노출되는 화면 단위 컴포넌트. 라우팅 없이 상태로 화면을 전환한다(MVP).

---

## 파일 목록

```
src/pages/
├── HomePage.tsx    # 프로젝트 경로 입력 화면
└── WorldPage.tsx   # 메인 게임 화면 (월드 맵 + NPC + 퀘스트)
```

---

## HomePage.tsx

CodeQuest 진입 화면. 사용자가 분석할 로컬 프로젝트 경로를 입력한다.

### Props

```ts
interface HomePageProps {
  onAnalyzed: (world: GameWorld) => void;
}
```

### 상태

- `projectPath: string` — 입력된 경로
- `isLoading: boolean` — 분석 진행 중 여부
- `error: string | null` — 오류 메시지

### 화면 흐름

1. 경로 입력창 + "탐험 시작" 버튼
2. 버튼 클릭 → `useAnalyze()` mutation 호출
3. 로딩 중: 스피너 + "프로젝트를 분석하는 중..."
4. 성공: `onAnalyzed(world)` 호출 → WorldPage로 전환
5. 실패: 오류 메시지 표시

### 레이아웃

```
┌─────────────────────────────────────────┐
│                                         │
│         🗺️  CodeQuest                   │
│    코드베이스를 게임처럼 탐험하세요          │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │ /Users/me/my-project            │   │  ← 경로 입력
│  └─────────────────────────────────┘   │
│                                         │
│           [ 탐험 시작 ]                  │
│                                         │
└─────────────────────────────────────────┘
```

---

## WorldPage.tsx

메인 게임 화면. 월드 맵, NPC 대화 패널, 퀘스트 패널로 구성된다.

### Props

```ts
interface WorldPageProps {
  world: GameWorld;
  onBack: () => void;
}
```

### 상태

- `selectedRegion: Region | null` — NPC 대화를 열 지역
- `showQuests: boolean` — 퀘스트 패널 표시 여부

### 화면 구성

```
┌──────────────────────────────────────────────┐
│  🗺️ my-project World      [퀘스트] [← 뒤로]  │  ← 헤더
├──────────────────────────────────────────────┤
│                                              │
│            [ WorldMap 컴포넌트 ]              │  ← 전체 영역
│       (React Flow 기반 지역 노드 맵)           │
│                                              │
│  ┌─────────────────┐                         │
│  │  NPCDialog      │  (selectedRegion 있을 때)│  ← 오버레이
│  └─────────────────┘                         │
│                         ┌──────────────────┐ │
│                         │  QuestPanel      │ │  ← 오버레이
│                         └──────────────────┘ │
└──────────────────────────────────────────────┘
```

### 동작

- 지역 노드 클릭 → `selectedRegion` 설정 → NPCDialog 표시
- "퀘스트" 버튼 클릭 → `showQuests` 토글 → QuestPanel 표시
- NPCDialog / QuestPanel은 서로 동시에 표시 가능
- "뒤로" 클릭 → `onBack()` → HomePage로 전환

---

## App.tsx (최상위 상태 관리)

라우터 없이 `currentPage` 상태로 화면을 전환한다.

```ts
type Page = "home" | "world";

function App() {
  const [page, setPage] = useState<Page>("home");
  const [world, setWorld] = useState<GameWorld | null>(null);

  if (page === "home") {
    return <HomePage onAnalyzed={(w) => { setWorld(w); setPage("world"); }} />;
  }
  return <WorldPage world={world!} onBack={() => setPage("home")} />;
}
```

---

## TanStack Query 설정

`src/main.tsx`에서 `QueryClientProvider`로 전체를 감싼다.

```ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 5 * 60 * 1000 },
  },
});
```
