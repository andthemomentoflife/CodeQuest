# quest — 퀘스트 생성 및 관리 모듈

## 역할

분석된 프로젝트 구조를 바탕으로 사용자에게 학습 퀘스트를 생성하고,
퀘스트 진행 상태와 XP를 관리한다.

---

## 퀘스트 유형

| 유형 | 설명 | XP |
|------|------|-----|
| 입문 (Beginner) | 특정 코드 요소의 위치 찾기 | +50 XP |
| 탐험 (Exploration) | 코드 흐름 또는 경로 추적 | +100 XP |
| 구조 이해 (Structure) | 지역/건물의 역할 파악 | +75 XP |

---

## 입력 / 출력

### 퀘스트 생성

- **입력**: `GameWorld` 데이터 + `ProjectAnalysis` 데이터
- **출력**: 퀘스트 목록

```python
[
  {
    "id": "q_001",
    "type": "Beginner",
    "title": "JWT 토큰 생성 위치를 찾아라",
    "description": "JWT 토큰을 생성하는 함수가 어느 건물에 있는지 찾아보세요.",
    "target": {
      "type": "function",
      "name": "encode_token",
      "file_path": "auth/jwt/jwt_handler.py"
    },
    "xp_reward": 50,
    "status": "incomplete"
  }
]
```

### 퀘스트 완료 처리

- **입력**: 퀘스트 ID, 사용자 답변
- **출력**: 정답 여부, 획득 XP, 누적 XP

---

## 구현 대상

### 1. `quest_generator.py`

LLM을 활용해 프로젝트 구조에 맞는 퀘스트를 생성한다.

```python
async def generate_quests(world: GameWorld, analysis: ProjectAnalysis) -> list[Quest]:
    ...
```

**LLM 호출 구성**

- 클라이언트: `openai.AsyncOpenAI(base_url=BASE_URL, api_key="EMPTY")`
- 모델: `VLLM_MODEL` (환경변수, 기본값 `openai/gpt-oss-120b`)
- 응답 방식: 단일 호출 (스트리밍 불필요)
- 출력 형식: JSON (프롬프트에서 JSON만 반환하도록 유도, regex로 추출)

프롬프트 예시:

```
아래 프로젝트 구조를 분석하여 학습 퀘스트를 생성하세요.

[프로젝트 구조]
{world_summary}

퀘스트 유형:
- Beginner: 특정 함수/클래스의 위치 찾기 (3개)
- Exploration: 코드 흐름 추적 (2개)
- Structure: 지역 핵심 요소 파악 (2개)

각 퀘스트는 JSON 형식으로 반환하세요.
```

**LLM 없이 생성 가능한 규칙 기반 퀘스트** (LLM 비용 절감용 폴백):

- Beginner: 클래스/함수 목록에서 무작위 선택 → "X를 찾아라" 형태
- Structure: 가장 많은 파일을 가진 지역 → "Y의 핵심 건물 3개를 찾아라"

### 2. `quest_validator.py`

사용자의 퀘스트 답변이 정답인지 검증한다.

```python
def validate_quest(quest: Quest, user_answer: QuestAnswer) -> ValidationResult:
    ...
```

검증 방식:

| 퀘스트 유형 | 검증 방식 |
|------------|---------|
| Beginner | `target.file_path` 또는 `target.name`과 답변 비교 |
| Exploration | 경로 일치 여부 체크 |
| Structure | 건물 목록 포함 여부 체크 |

### 3. `progress_manager.py`

사용자의 퀘스트 진행 상태와 XP를 JSON 파일로 저장/불러온다.

```python
def load_progress(save_path: str) -> UserProgress:
    ...

def save_progress(progress: UserProgress, save_path: str) -> None:
    ...

def complete_quest(quest_id: str, progress: UserProgress) -> UserProgress:
    ...
```

저장 파일 형식 (`progress.json`):

```json
{
  "total_xp": 125,
  "completed_quests": ["q_001", "q_003"],
  "incomplete_quests": ["q_002", "q_004", "q_005"]
}
```

### 4. `models.py`

퀘스트 관련 Pydantic 모델.

```python
class QuestTarget(BaseModel):
    type: str           # "function" | "class" | "file" | "region"
    name: str
    file_path: str | None = None
    region_path: str | None = None

class Quest(BaseModel):
    id: str
    type: str           # "Beginner" | "Exploration" | "Structure"
    title: str
    description: str
    target: QuestTarget
    xp_reward: int
    status: str         # "incomplete" | "complete"

class QuestAnswer(BaseModel):
    quest_id: str
    answer: str         # 사용자가 선택/입력한 답변

class ValidationResult(BaseModel):
    is_correct: bool
    xp_gained: int
    total_xp: int
    feedback: str

class UserProgress(BaseModel):
    total_xp: int
    completed_quests: list[str]
    incomplete_quests: list[str]
```

---

## API 엔드포인트 (main.py에서 연결)

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/quest/generate` | 프로젝트 기반 퀘스트 생성 |
| GET | `/quest/list` | 퀘스트 목록 반환 |
| POST | `/quest/{quest_id}/submit` | 퀘스트 답변 제출 및 검증 |
| GET | `/quest/progress` | 사용자 XP 및 진행 상태 조회 |

---

## 주의 사항

- 퀘스트는 프로젝트 분석 완료 후 1회 생성하고 `quests.json`으로 캐싱한다.
- 프로젝트가 변경되면 퀘스트를 재생성할 수 있도록 강제 재생성 옵션을 지원한다.
- LLM 퀘스트 생성 실패 시 규칙 기반 퀘스트로 폴백한다.
