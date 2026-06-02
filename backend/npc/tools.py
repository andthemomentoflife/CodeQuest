from pathlib import Path

from ..world.models import GameWorld

# OpenAI function calling 포맷
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "search_code",
            "description": "프로젝트 내 특정 키워드로 코드를 검색한다.",
            "parameters": {
                "type": "object",
                "properties": {
                    "keyword": {"type": "string", "description": "검색할 키워드"},
                    "file_path": {"type": "string", "description": "검색 범위 파일 경로 (선택)"},
                },
                "required": ["keyword"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "read_file",
            "description": "특정 파일의 내용을 읽는다.",
            "parameters": {
                "type": "object",
                "properties": {
                    "file_path": {"type": "string", "description": "읽을 파일의 경로"},
                },
                "required": ["file_path"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_region_info",
            "description": "특정 지역(디렉토리)의 구조 정보를 반환한다.",
            "parameters": {
                "type": "object",
                "properties": {
                    "region_path": {"type": "string", "description": "조회할 지역의 경로"},
                },
                "required": ["region_path"],
            },
        },
    },
]


def _safe_path(file_path: str, project_root: str) -> Path | None:
    root = Path(project_root).resolve()
    target = (root / file_path).resolve()
    if not str(target).startswith(str(root)):
        return None
    return target


def search_code(keyword: str, project_root: str, file_path: str | None = None) -> str:
    root = Path(project_root).resolve()
    results: list[str] = []

    if file_path:
        target = _safe_path(file_path, project_root)
        search_paths = [target] if target and target.is_file() else []
    else:
        search_paths = list(root.rglob("*.py"))

    for path in search_paths:
        try:
            for i, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
                if keyword.lower() in line.lower():
                    results.append(f"{path.relative_to(root)}:{i}: {line.strip()}")
                    if len(results) >= 50:
                        return "\n".join(results)
        except Exception:
            pass

    return "\n".join(results) if results else "검색 결과 없음"


def read_file(file_path: str, project_root: str) -> str:
    target = _safe_path(file_path, project_root)
    if not target:
        return "접근 불가: 프로젝트 외부 경로"
    try:
        return target.read_text(encoding="utf-8")
    except Exception as e:
        return f"파일 읽기 실패: {e}"


def execute_tool(tool_name: str, tool_input: dict, project_root: str, world: GameWorld | None = None) -> str:
    if tool_name == "search_code":
        return search_code(tool_input["keyword"], project_root, tool_input.get("file_path"))
    if tool_name == "read_file":
        return read_file(tool_input["file_path"], project_root)
    if tool_name == "get_region_info" and world:
        region = next((r for r in world.regions if r.path == tool_input["region_path"]), None)
        if not region:
            return f"지역 '{tool_input['region_path']}'을 찾을 수 없습니다."
        buildings = ", ".join(b.name for b in region.buildings) or "없음"
        return f"지역: {region.name}\nNPC: {region.npc_name}\n건물: {buildings}\n레벨: {region.level}"
    return "알 수 없는 도구"
