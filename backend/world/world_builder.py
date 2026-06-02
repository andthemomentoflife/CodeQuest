from ..analyzer.models import ProjectAnalysis
from .building_mapper import map_file_to_building
from .models import GameWorld, Region
from .npc_namer import generate_npc_name
from .region_mapper import depth_to_level, dir_name_to_region_name


def _path_to_id(path: str) -> str:
    return path.replace("/", "_").replace(".", "root")


def _get_direct_children(region_path: str, all_paths: list[str]) -> list[str]:
    if region_path == ".":
        return [p for p in all_paths if p != "." and "/" not in p]
    prefix = region_path + "/"
    target_depth = region_path.count("/") + 1
    return [p for p in all_paths if p.startswith(prefix) and p.count("/") == target_depth]


def build_world(analysis: ProjectAnalysis) -> GameWorld:
    all_paths = [d.path for d in analysis.directories]
    regions: list[Region] = []

    for dir_info in analysis.directories:
        if dir_info.depth == 0:
            continue
        if not dir_info.files:  # Python 파일이 없는 디렉토리 제외
            continue

        level, emoji = depth_to_level(dir_info.depth)
        non_init = [f for f in dir_info.files if f.name != "__init__.py"]
        buildings = [map_file_to_building(f, i) for i, f in enumerate(non_init)]

        regions.append(Region(
            id=_path_to_id(dir_info.path),
            name=dir_name_to_region_name(dir_info.path, level),
            level=level,
            emoji=emoji,
            path=dir_info.path,
            depth=dir_info.depth,
            buildings=buildings,
            npc_name=generate_npc_name(dir_info.path),
            children=_get_direct_children(dir_info.path, all_paths),
        ))

    return GameWorld(world_name=f"{analysis.root} World", regions=regions)
