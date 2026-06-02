# CodeQuest: Tech Stack

## 전체 아키텍처

```
[Frontend: 게임 UI]  ←→  [Backend: Python API]  ←→  [LLM: Claude API]
                               ↕
                     [Code Analyzer: AST]
                               ↕
                     [Local Project Directory]
```

---

## Backend

| 항목 | 선택 | 이유 |
|------|------|------|
| 언어 | Python 3.11+ | MVP 지원 언어, AST 분석 내장 |
| 웹 프레임워크 | FastAPI | 비동기 지원, LLM 스트리밍 처리에 적합 |
| 데이터 검증 | Pydantic v2 | FastAPI 기본 통합, 타입 안전성 |
| 패키지 관리 | uv | 빠른 의존성 설치 |

---

## 코드 분석 (Code Analyzer)

| 항목 | 선택 | 이유 |
|------|------|------|
| Python 파싱 | `ast` (built-in) | 함수/클래스 추출, 외부 의존성 없음 |
| 디렉토리 탐색 | `pathlib` (built-in) | 디렉토리 깊이 및 구조 분석 |
| 파일 필터링 | `fnmatch` (built-in) | `.py` 파일 필터링 |

추출 대상:
- 디렉토리 계층 구조 (World → Country → Kingdom → City → District → Village)
- 파일 목록 (→ Building)
- 클래스 이름, 함수 이름 (NPC 설명 생성용)

---

## LLM 연동

| 항목 | 선택 | 이유 |
|------|------|------|
| SDK | `anthropic` (Python SDK) | Claude API 공식 SDK |
| 모델 | claude-sonnet-4-6 | NPC 설명, Q&A, 퀘스트 생성 |
| 기능 | Tool Use + Agentic Workflow | 코드 탐색, 흐름 분석 |
| 응답 방식 | Streaming | NPC 대화 시 실시간 출력 |

LLM 사용 시나리오:
- **NPC 설명 생성**: 디렉토리 구조 + 파일/클래스/함수 목록 → 지역 설명 생성
- **사용자 Q&A**: 자유 질문 → Tool Calling으로 필요한 코드 검색 후 응답
- **퀘스트 생성**: 프로젝트 분석 결과 → 입문/탐험/구조 이해 퀘스트 생성

---

## Frontend (게임 UI)

| 항목 | 선택 | 이유 |
|------|------|------|
| 프레임워크 | React 19 + TypeScript | 컴포넌트 기반, 상태 관리 용이 |
| 빌드 도구 | Vite | 빠른 개발 서버 |
| 게임 월드 렌더링 | React Flow | 노드/엣지 기반 맵 표현, 커스텀 노드 지원 |
| 스타일링 | Tailwind CSS | 빠른 UI 구성 |
| API 통신 | TanStack Query | 서버 상태 관리, 캐싱 |
| 스트리밍 | EventSource (SSE) | NPC 대화 실시간 출력 |

### 게임 월드 렌더링: React Flow 선택 이유

```
React Flow 노드 = 게임 지역(Country/Kingdom/City)
React Flow 엣지 = 지역 간 연결 관계
커스텀 노드     = 지역별 아이콘, NPC 배치, 건물 목록 표시
```

- 줌/팬 내장 지원 (맵 탐험에 적합)
- 계층적 레이아웃 표현 가능
- 클릭 이벤트 → NPC 대화 트리거

---

## 데이터 저장

| 항목 | 선택 | 이유 |
|------|------|------|
| 분석 결과 캐시 | JSON 파일 (로컬) | MVP 단계, 외부 DB 불필요 |
| 퀘스트/XP 상태 | JSON 파일 (로컬) | 사용자 진행 상태 저장 |

MVP에서는 별도 DB 없이 로컬 JSON 파일로 상태를 유지한다.

---

## 디렉토리 구조 (제안)

```
CodeQuest/
├── backend/
│   ├── analyzer/         # Python AST 코드 분석
│   ├── world/            # 게임 월드 생성 로직
│   ├── npc/              # NPC 생성 및 대화
│   ├── quest/            # 퀘스트 생성
│   └── main.py           # FastAPI 진입점
├── frontend/
│   ├── src/
│   │   ├── components/   # React 컴포넌트
│   │   ├── pages/        # 화면 단위
│   │   └── api/          # 백엔드 통신
│   └── vite.config.ts
└── pyproject.toml
```

---

## 핵심 의존성 요약

### Backend (pyproject.toml)
```toml
[project]
dependencies = [
    "fastapi",
    "uvicorn",
    "anthropic",
    "pydantic",
]
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "react": "^19",
    "reactflow": "^11",
    "tailwindcss": "^4",
    "@tanstack/react-query": "^5"
  }
}
```

---

## MVP 외 확장 시 고려 기술

| 기능 | 기술 |
|------|------|
| TypeScript/JS 분석 | `tree-sitter` (다국어 파서) |
| Java/Go 분석 | `tree-sitter` |
| 3D 월드 | Three.js / React Three Fiber |
| GitHub 연동 | GitHub REST API + `gitpython` |
| 실시간 파일 감지 | `watchdog` (Python) |
