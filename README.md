# CodeQuest 🗺️

> 코드베이스를 게임처럼 탐험하는 AI 플랫폼

개발자가 로컬 프로젝트를 입력하면, CodeQuest가 디렉토리 구조를 게임 월드로 변환합니다.
각 지역을 탐험하고 NPC와 대화하며 코드의 역할과 구조를 자연스럽게 학습할 수 있습니다.

```
기존 분석 도구          CodeQuest
─────────────        ─────────────────────
project/             🌎 Auth Country
├─ auth/       →      └─ 🏰 JWT Kingdom
├─ payment/          🏦 Payment Kingdom
└─ user/             🌲 User Forest
```

---

## 주요 기능

- **월드 맵**: 디렉토리 구조를 React Flow 기반 게임 맵으로 시각화
- **파일 탐색**: 각 지역(Region)을 클릭하면 파일·클래스·함수 목록을 트리 형태로 조회
- **NPC 대화**: 지역마다 AI NPC가 배치되어 코드 역할을 판타지 어투로 설명
- **Tool Calling**: NPC가 필요 시 실제 코드를 검색·열람하며 답변
- **퀘스트 시스템**: LLM이 프로젝트 구조를 분석해 학습 퀘스트 자동 생성
- **스트리밍 응답**: NPC 소개와 대화가 실시간 스트리밍으로 표시

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| Backend | Python 3.11+, FastAPI, Pydantic v2 |
| 코드 분석 | Python `ast` (내장), `pathlib` |
| LLM | vLLM (OpenAI-compatible API) |
| Frontend | React 19, TypeScript, Vite |
| 게임 월드 렌더링 | React Flow |
| 스타일링 | Tailwind CSS v4 |
| 서버 상태 관리 | TanStack Query |
| 스트리밍 | Fetch ReadableStream |

---

## 시작하기

### 요구사항

- Python 3.11+
- Node.js 18+
- vLLM 서버 (OpenAI-compatible API)

### 1. 저장소 클론

```bash
git clone https://github.com/your-username/CodeQuest.git
cd CodeQuest
```

### 2. 환경 변수 설정

```bash
cp .env.example .env
```

`.env` 파일을 열어 vLLM 서버 주소를 입력합니다:

```env
BASE_URL=http://your-vllm-host:port/v1
VLLM_MODEL=your-model-name
```

또는 시스템 환경변수로 설정해도 동작합니다:

```bash
export BASE_URL=http://your-vllm-host:port/v1
export VLLM_MODEL=your-model-name
```

### 3. 백엔드 실행

```bash
pip install -e .
uvicorn backend.main:app --reload --port 8000
```

API 문서: http://localhost:8000/docs

### 4. 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev
```

브라우저: http://localhost:5173

---

## 사용 방법

1. http://localhost:5173 접속
2. 분석할 로컬 프로젝트 경로 입력 (예: `/Users/me/my-project`)
3. **탐험 시작** 클릭 → 게임 월드 생성
4. 노드 클릭 → 파일·클래스·함수 목록 확인
5. **NPC와 대화 시작하기** → NPC 소개 스트리밍 후 자유 대화
6. **퀘스트** 버튼 → 퀘스트 생성 및 제출

---

## 프로젝트 구조

```
CodeQuest/
├── backend/
│   ├── analyzer/       # Python AST 코드 분석 (디렉토리·클래스·함수 추출)
│   ├── world/          # 게임 월드 생성 (디렉토리 → Region, 파일 → Building)
│   ├── npc/            # NPC 설명 생성 (스트리밍) + 대화 처리 (Tool Calling)
│   ├── quest/          # 퀘스트 생성·검증·진행 상태 관리
│   ├── prompts/        # LLM 프롬프트 파일 (수정으로 NPC 어투 커스터마이징 가능)
│   ├── config.py       # 환경 변수 로드
│   ├── main.py         # FastAPI 앱 진입점
│   └── cli.py          # CLI 분석 도구
├── frontend/
│   └── src/
│       ├── api/        # 백엔드 통신 (TanStack Query)
│       ├── components/ # WorldMap, RegionDetailPanel, NPCDialog, QuestPanel 등
│       └── pages/      # HomePage, WorldPage
├── .env.example
└── pyproject.toml
```

---

## 월드 생성 규칙

### 디렉토리 → 지역 (Region)

| 디렉토리 깊이 | 지역 타입 |
|------------|---------|
| Level 1 | 🌎 Country |
| Level 2 | 🏰 Kingdom |
| Level 3 | 🏙️ City |
| Level 4 | 🏘️ District |
| Level 5+ | 🌲 Village |

### 파일 → 건물 (Building)

파일명 키워드에 따라 건물 타입이 결정됩니다:

| 키워드 | 건물 |
|--------|------|
| service, manager, controller | 🗼 Tower |
| handler, util, helper | 🔧 Workshop |
| model, schema, entity | 🗃️ Archive |
| repository, store, db | 📚 Library |
| router, route, api | ⚔️ Guild |
| config, setting | 🏰 Castle |

---

## NPC 어투 커스터마이징

`backend/prompts/` 폴더의 텍스트 파일을 수정하면 NPC 성격과 말투를 바꿀 수 있습니다:

- `npc_description.txt` — 지역 첫 방문 시 NPC 자기소개
- `npc_chat_system.txt` — NPC 대화 시스템 프롬프트
- `quest_generation.txt` — 퀘스트 생성 프롬프트

---

## CLI 사용

GUI 없이 터미널에서 프로젝트 구조를 확인할 수 있습니다:

```bash
python -m backend.cli analyze /path/to/your/project
```

출력 예시:
```
Analyzing: my-project

Root      : my-project
Directories: 8
Python files: 42

🌎 my-project World
🌎 auth  [NPC: Auth Guardian]
  📚 JWT Library
  🗼 Auth Tower
  🏰 Config Castle
  🏰 Payment Kingdom  [NPC: Payment Sage]
    📚 Payment Library
    🔧 Billing Workshop
```

---

## MVP 범위

**포함**
- 로컬 Python 프로젝트 분석
- 게임 월드 시각화 (React Flow)
- NPC AI 대화 (Tool Calling 포함)
- 퀘스트 생성 및 XP 시스템

**제외 (향후 확장)**
- TypeScript / JavaScript / Java / Go 지원
- GitHub 연동
- 멀티플레이어
- 3D 월드 (Three.js)
- 실시간 파일 감지

---

## 라이선스

MIT
