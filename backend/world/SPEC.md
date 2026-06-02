# world — 게임 월드 생성 모듈

## 역할

`analyzer`가 추출한 프로젝트 구조 데이터를 게임 월드 형태로 변환한다.
디렉토리는 지역(Region)으로, 파일은 건물(Building)로 매핑한다.

---

## 입력 / 출력

- **입력**: `analyzer.ProjectAnalysis` 데이터
- **출력**: 게임 월드 구조 데이터 (프론트엔드 렌더링 및 NPC 생성에 사용)

```python
{
  "world_name": "my-project World",
  "regions": [
    {
      "id": "auth",
      "name": "Auth Country",
      "level": "Country",
      "emoji": "🏰",
      "path": "auth",
      "depth": 1,
      "buildings": [
        {
          "id": "auth_service",
          "name": "Auth Tower",
          "emoji": "🗼",
          "file_path": "auth/auth_service.py",
          "type": "Tower"
        }
      ],
      "npc_name": "Auth Guardian",
      "children": ["auth/jwt"]
    }
  ]
}
```

---

## 구현 대상

### 1. `region_mapper.py`

디렉토리 깊이를 게임 지역 계층으로 변환한다.

| 디렉토리 깊이 | 게임 명칭 | 이모지 |
|-------------|---------|-------|
| Root        | World   | 🌎    |
| Level 1     | Country | 🏔️    |
| Level 2     | Kingdom | 🏰    |
| Level 3     | City    | 🏙️    |
| Level 4     | District| 🏘️    |
| Level 5+    | Village | 🌲    |

```python
def map_directory_to_region(dir_info: DirectoryInfo) -> Region:
    ...
```

- 디렉토리 이름 + 지역 계층명을 조합해 지역명 생성 (예: `auth` → `Auth Country`)
- 지역 계층별 이모지 자동 배정

### 2. `building_mapper.py`

파일을 건물 타입으로 변환한다.

```python
BUILDING_TYPES = [
    "Library", "Tower", "Castle", "Workshop",
    "Guild", "Market", "Temple", "Archive"
]
```

- 파일명 키워드 기반으로 건물 타입 결정
  - `service`, `manager` → `Tower`
  - `handler`, `util`, `helper` → `Workshop`
  - `model`, `schema`, `entity` → `Archive`
  - `repository`, `store`, `db` → `Library`
  - `router`, `controller`, `api` → `Guild`
  - 기타 → 파일 인덱스 기반으로 `BUILDING_TYPES`에서 순환 선택
- 건물명: `{파일 핵심 이름} {건물 타입}` (예: `jwt_handler.py` → `JWT Workshop`)

```python
def map_file_to_building(file_info: FileInfo) -> Building:
    ...
```

### 3. `npc_namer.py`

각 지역(디렉토리)의 NPC 이름을 생성한다.

- 규칙: `{지역 핵심 이름} Guardian` (예: `auth` → `Auth Guardian`)
- 추후 LLM 기반 이름 생성으로 확장 가능

```python
def generate_npc_name(region_name: str) -> str:
    ...
```

### 4. `models.py`

게임 월드 구조를 담는 Pydantic 모델 정의.

```python
class Building(BaseModel):
    id: str
    name: str
    emoji: str
    file_path: str
    type: str

class Region(BaseModel):
    id: str
    name: str
    level: str          # Country / Kingdom / City / District / Village
    emoji: str
    path: str
    depth: int
    buildings: list[Building]
    npc_name: str
    children: list[str]  # 자식 region의 path 목록

class GameWorld(BaseModel):
    world_name: str
    regions: list[Region]
```

### 5. `world_builder.py`

`analyzer` 결과를 받아 전체 `GameWorld`를 조립하는 진입 함수.

```python
def build_world(analysis: ProjectAnalysis) -> GameWorld:
    ...
```

---

## 주의 사항

- 루트 디렉토리 자체는 World로 처리하고 별도 Region으로 표현하지 않는다.
- 파일이 없는 디렉토리(빈 폴더)도 Region으로 생성하되 buildings는 빈 목록으로 둔다.
- 지역명 중복 방지: 동일 이름이 있을 경우 path를 기반으로 구분한다.
