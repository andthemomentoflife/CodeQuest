# components — React 컴포넌트

## 역할

게임 월드 렌더링, NPC 대화 UI, 퀘스트 패널 등 화면 구성 요소를 담당한다.
React Flow 기반으로 지역을 노드로 표현하고, NPC 클릭 시 대화 패널이 열린다.

---

## 파일 목록

```
src/components/
├── WorldMap.tsx        # React Flow 기반 월드 맵 전체
├── RegionNode.tsx      # 지역 노드 (커스텀 React Flow 노드)
├── BuildingList.tsx    # 지역 내 건물 목록
├── NPCDialog.tsx       # NPC 소개 + 대화 패널
├── ChatInput.tsx       # 대화 입력창
└── QuestPanel.tsx      # 퀘스트 목록 + 답변 제출
```

---

## WorldMap.tsx

게임 월드의 지역을 React Flow 노드/엣지로 렌더링한다.

### Props

```ts
interface WorldMapProps {
  world: GameWorld;
  onRegionClick: (region: Region) => void;
}
```

### 동작

1. `world.regions`를 React Flow `Node[]`로 변환
   - 노드 타입: `"regionNode"` (커스텀)
   - 위치: depth와 인덱스 기반 자동 배치 (depth → y축, 형제 순서 → x축)
2. `children` 관계로 `Edge[]` 생성
3. 노드 클릭 시 `onRegionClick(region)` 호출

### 레이아웃 계산

```ts
function layoutRegions(regions: Region[]): { id: string; x: number; y: number }[] {
  // depth * 200 = y, 형제 index * 300 = x
}
```

### 의존성

- `reactflow`: `ReactFlow`, `Background`, `Controls`, `MiniMap`

---

## RegionNode.tsx

React Flow 커스텀 노드. 지역 이름, 레벨, 이모지, NPC 이름을 표시한다.

### Props (React Flow NodeProps)

```ts
interface RegionNodeData {
  region: Region;
  onClick: () => void;
}
```

### 표시 내용

```
┌─────────────────────┐
│  🌎  Auth Country    │
│  NPC: Auth Guardian  │
│  건물 3개            │
└─────────────────────┘
```

- 레벨별 테두리 색상: Country(파랑), Kingdom(보라), City(초록), District(주황), Village(회색)
- 클릭 시 `onClick` 호출 → NPCDialog 열림

---

## BuildingList.tsx

지역 내 건물 목록을 표시한다.

### Props

```ts
interface BuildingListProps {
  buildings: Building[];
}
```

### 표시 내용

```
📚 Auth Library
🗼 JWT Tower
🏪 Token Market
```

---

## NPCDialog.tsx

선택된 지역의 NPC와 대화하는 패널.

### Props

```ts
interface NPCDialogProps {
  region: Region;
  onClose: () => void;
}
```

### 상태 흐름

1. `region`이 설정되면 `streamNPCDescription()` 호출
2. NPC 소개 텍스트가 스트리밍으로 표시됨 (타이핑 효과)
3. 소개 완료 후 대화 입력창(`ChatInput`) 활성화
4. 대화 히스토리는 `useState`로 로컬 관리

### 레이아웃

```
┌──────────────────────────────────┐
│  🏰 JWT Kingdom  [NPC: JWT Guard] │
│  ─────────────────────────────── │
│  나는 JWT Guardian이다...          │  ← 스트리밍 텍스트
│                                  │
│  [사용자]: JWT 토큰은 어디서 만들어?│
│  [JWT Guard]: jwt_handler.py에서  │
│                                  │
│  ┌─────────────────────────────┐ │
│  │ 질문을 입력하세요...          │ │  ← ChatInput
│  └─────────────────────────────┘ │
│                         [닫기]   │
└──────────────────────────────────┘
```

---

## ChatInput.tsx

NPC 대화 입력창.

### Props

```ts
interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}
```

- `Enter` 키 또는 전송 버튼으로 제출
- `disabled=true` 이면 로딩 스피너 표시

---

## QuestPanel.tsx

퀘스트 목록 조회, 내용 표시, 답변 제출 패널.

### Props

```ts
interface QuestPanelProps {
  onClose: () => void;
}
```

### 상태 흐름

1. 마운트 시 `useQuests()` 로 퀘스트 목록 로드
2. 퀘스트 클릭 → 상세 내용 + 답변 입력창 표시
3. 답변 제출 → `submitQuest()` 호출 → 결과(정답/오답, XP) 표시
4. 상단에 현재 누적 XP 표시 (`useProgress()`)

### 레이아웃

```
┌──────────────────────────────────┐
│  📋 퀘스트  |  ⭐ 125 XP         │
│  ─────────────────────────────── │
│  [Beginner] JWT 토큰 생성 위치를... │
│  [Exploration] 로그인 흐름 찾기   │
│  [Structure] Auth Country 핵심... │
│                        [닫기]    │
└──────────────────────────────────┘
```

---

## 컴포넌트 계층

```
WorldPage
├── WorldMap
│   └── RegionNode (React Flow 커스텀 노드)
│       └── BuildingList
├── NPCDialog (조건부 렌더)
│   └── ChatInput
└── QuestPanel (조건부 렌더)
```
