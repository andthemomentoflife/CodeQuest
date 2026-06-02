# npc — NPC 생성 및 대화 모듈

## 역할

각 지역(Region)에 배치된 NPC의 설명을 LLM으로 생성하고,
사용자와의 자유 대화를 처리한다. Tool Calling을 통해 코드 탐색도 지원한다.

---

## 입력 / 출력

### NPC 설명 생성

- **입력**: 특정 Region 데이터 (지역명, 파일 목록, 클래스/함수 목록)
- **출력**: NPC 소개 텍스트 (스트리밍)

```
나는 Auth Guardian이다.

이 지역은 인증 토큰 생성과 검증을 담당한다.
주요 건물로는 JWT Workshop과 Auth Tower가 존재한다.
핵심 클래스로는 AuthService, JWTHandler가 있다.
```

### 사용자 대화

- **입력**: 사용자 질문 텍스트, 현재 NPC 컨텍스트, 대화 히스토리
- **출력**: AI 응답 텍스트 (스트리밍), 필요 시 Tool 호출 결과 포함

---

## 구현 대상

### 1. `npc_describer.py`

NPC 소개 텍스트를 LLM으로 생성한다.

```python
async def generate_npc_description(region: Region, world: GameWorld) -> AsyncIterator[str]:
    ...
```

**LLM 호출 구성**

- 클라이언트: `openai.AsyncOpenAI(base_url=BASE_URL, api_key="EMPTY")`
- 모델: `VLLM_MODEL` (환경변수, 기본값 `openai/gpt-oss-120b`)
- 응답 방식: Streaming (`stream=True`)
- 시스템 프롬프트: NPC 캐릭터 페르소나 설정
- 사용자 프롬프트: 지역 구조 데이터 삽입

프롬프트 예시:

```
당신은 {npc_name}입니다. 게임 세계 {region_name}의 수호자입니다.
아래 정보를 바탕으로 이 지역을 1인칭으로 소개하세요.

[지역 정보]
- 지역명: {region_name} ({level})
- 건물 목록: {building_names}
- 주요 클래스: {class_names}
- 주요 함수: {function_names}
```

### 2. `chat_handler.py`

사용자와 NPC 간 자유 대화를 처리한다.

```python
async def chat_with_npc(
    user_message: str,
    npc_context: NPCContext,
    history: list[Message],
) -> AsyncIterator[str]:
    ...
```

- 대화 히스토리를 누적하여 문맥 유지
- Tool Calling 활성화: 필요 시 코드 파일 내용 검색 수행
- Streaming으로 응답 반환

### 3. `tools.py`

LLM이 사용할 Tool 정의. OpenAI function calling 포맷을 사용한다.

```python
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "search_code",
            "description": "프로젝트 내 특정 키워드로 코드를 검색한다.",
            "parameters": {
                "type": "object",
                "properties": {
                    "keyword": {"type": "string"},
                    "file_path": {"type": "string", "description": "검색 범위 파일 경로 (선택)"}
                },
                "required": ["keyword"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "read_file",
            "description": "특정 파일의 내용을 읽는다.",
            "parameters": {
                "type": "object",
                "properties": {"file_path": {"type": "string"}},
                "required": ["file_path"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_region_info",
            "description": "특정 지역(디렉토리)의 구조 정보를 반환한다.",
            "parameters": {
                "type": "object",
                "properties": {"region_path": {"type": "string"}},
                "required": ["region_path"]
            }
        }
    }
]
```

Tool 결과는 OpenAI 포맷으로 전달한다:
```python
{"role": "tool", "tool_call_id": tc.id, "content": result}
```

Tool 실행 함수:

```python
def execute_tool(tool_name: str, tool_input: dict, project_root: str) -> str:
    ...
```

### 4. `models.py`

NPC 대화 관련 Pydantic 모델.

```python
class Message(BaseModel):
    role: str           # "user" | "assistant"
    content: str

class NPCContext(BaseModel):
    npc_name: str
    region: Region
    world: GameWorld
    project_root: str

class ChatRequest(BaseModel):
    npc_context: NPCContext
    user_message: str
    history: list[Message]
```

---

## API 엔드포인트 (main.py에서 연결)

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | `/npc/{region_id}/description` | NPC 소개 텍스트 스트리밍 |
| POST | `/npc/{region_id}/chat` | 사용자 대화 처리 스트리밍 |

---

## 주의 사항

- LLM 호출 비용을 줄이기 위해 NPC 설명은 최초 1회 생성 후 JSON 파일로 캐싱한다.
- Tool 실행 시 프로젝트 루트 밖의 파일 접근을 차단한다 (경로 탈출 방지).
- 대화 히스토리는 최대 20턴까지만 유지하여 컨텍스트 초과를 방지한다.
