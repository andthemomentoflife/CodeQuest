from pathlib import Path

from ..analyzer.models import FileInfo
from .models import Building

BUILDING_TYPES = ["Library", "Tower", "Castle", "Workshop", "Guild", "Market", "Temple", "Archive"]

BUILDING_EMOJIS: dict[str, str] = {
    "Library": "📚",
    "Tower": "🗼",
    "Castle": "🏰",
    "Workshop": "🔧",
    "Guild": "⚔️",
    "Market": "🏪",
    "Temple": "🏛️",
    "Archive": "🗃️",
}

KEYWORD_RULES: list[tuple[set[str], str]] = [
    ({"service", "manager", "controller"}, "Tower"),
    ({"handler", "util", "helper", "middleware"}, "Workshop"),
    ({"model", "schema", "entity", "dto"}, "Archive"),
    ({"repository", "store", "db", "database", "dao"}, "Library"),
    ({"router", "route", "api", "endpoint"}, "Guild"),
    ({"config", "setting", "const", "constant"}, "Castle"),
]

STRIP_WORDS = {
    "service", "handler", "manager", "controller", "repository", "util",
    "helper", "middleware", "router", "route", "model", "schema", "entity",
    "dto", "store", "config", "setting", "test", "spec", "mock", "dao", "api",
}


def _resolve_building_type(stem: str, index: int) -> str:
    lower = stem.lower()
    for keywords, building_type in KEYWORD_RULES:
        if any(kw in lower for kw in keywords):
            return building_type
    return BUILDING_TYPES[index % len(BUILDING_TYPES)]


def _core_name(stem: str) -> str:
    parts = stem.split("_")
    core = [p for p in parts if p.lower() not in STRIP_WORDS]
    chosen = core if core else parts[:1]
    return " ".join(w.upper() if len(w) <= 3 else w.title() for w in chosen)


def map_file_to_building(file_info: FileInfo, index: int) -> Building:
    stem = Path(file_info.name).stem
    building_type = _resolve_building_type(stem, index)
    core = _core_name(stem)
    return Building(
        id=stem.replace("_", "-"),
        name=f"{core} {building_type}",
        emoji=BUILDING_EMOJIS[building_type],
        file_path=file_info.path,
        type=building_type,
        classes=file_info.classes,
        functions=file_info.functions,
    )
