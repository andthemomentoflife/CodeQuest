# analyzer — 코드 분석 모듈

## 역할

사용자가 입력한 로컬 프로젝트 디렉토리를 탐색하여, 게임 월드 생성에 필요한 구조 데이터를 추출한다.

---

## 입력 / 출력

- **입력**: 로컬 프로젝트 루트 경로 (예: `/Users/user/my-project`)
- **출력**: 아래 구조의 분석 결과 데이터 (JSON 직렬화 가능)

```python
{
  "root": "my-project",
  "directories": [
    {
      "path": "auth/jwt",
      "depth": 2,           # 루트 기준 깊이
      "files": [
        {
          "name": "jwt_handler.py",
          "path": "auth/jwt/jwt_handler.py",
          "classes": ["JWTHandler"],
          "functions": ["encode_token", "decode_token", "validate_token"]
        }
      ]
    }
  ]
}
```

---

## 구현 대상

### 1. `directory_scanner.py`

디렉토리 구조를 재귀적으로 탐색한다.

- `pathlib.Path`를 사용해 루트 경로부터 모든 하위 디렉토리를 탐색
- 각 디렉토리의 루트 기준 깊이(depth) 계산
- `.git`, `__pycache__`, `node_modules`, `.venv` 등 무시할 디렉토리 목록 관리
- MVP: `.py` 파일만 수집 (`fnmatch` 활용)

```python
def scan_directory(root_path: str) -> DirectoryTree:
    ...
```

### 2. `python_parser.py`

개별 `.py` 파일을 파싱하여 클래스와 함수 이름을 추출한다.

- `ast.parse()`로 소스 코드를 AST로 변환
- `ast.ClassDef` 노드 → 클래스 이름 목록
- `ast.FunctionDef` / `ast.AsyncFunctionDef` 노드 → 함수 이름 목록
- 파싱 실패 시 해당 파일은 건너뜀 (빈 클래스/함수 목록 반환)

```python
def parse_python_file(file_path: str) -> FileInfo:
    ...
```

### 3. `models.py`

분석 결과를 담는 Pydantic 모델 정의.

```python
class FileInfo(BaseModel):
    name: str
    path: str
    classes: list[str]
    functions: list[str]

class DirectoryInfo(BaseModel):
    path: str
    depth: int
    files: list[FileInfo]

class ProjectAnalysis(BaseModel):
    root: str
    directories: list[DirectoryInfo]
```

---

## 제외 대상

- 바이너리 파일, 이미지, 설정 파일 (`.env`, `.toml` 등)
- 테스트 디렉토리 (`tests/`, `test_*.py`) — MVP에서는 포함 여부 선택 가능
- 심볼릭 링크

---

## 주의 사항

- 분석 대상 프로젝트가 매우 클 수 있으므로, 파일 수 상한선(예: 500개) 설정을 고려한다.
- 파싱 에러가 있는 파일은 건너뛰고 분석을 계속 진행한다.
