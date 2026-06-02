import sys


def main():
    if len(sys.argv) < 3:
        print("사용법: python -m backend.cli <command> <args>")
        print()
        print("Commands:")
        print("  analyze <project_path>   프로젝트를 분석하고 게임 월드를 출력합니다")
        sys.exit(1)

    command = sys.argv[1]

    if command == "analyze":
        _run_analyze(sys.argv[2])
    else:
        print(f"알 수 없는 명령: {command}")
        sys.exit(1)


def _run_analyze(project_path: str):
    from .analyzer.directory_scanner import scan_directory
    from .world.world_builder import build_world

    print(f"Analyzing: {project_path}\n")
    analysis = scan_directory(project_path)
    world = build_world(analysis)

    total_files = sum(len(d.files) for d in analysis.directories)
    print(f"Root      : {analysis.root}")
    print(f"Directories: {len(analysis.directories) - 1}")
    print(f"Python files: {total_files}")
    print()
    print(f"🌎 {world.world_name}")
    _print_regions(world.regions, parent_path=".", visual_depth=1)


def _print_regions(regions, parent_path: str, visual_depth: int):
    for region in _visible_children(regions, parent_path):
        indent = "  " * (visual_depth - 1)
        print(f"{indent}{region.emoji} {region.name}  [NPC: {region.npc_name}]")
        for building in region.buildings:
            print(f"{indent}  {building.emoji} {building.name}")
        _print_regions(regions, region.path, visual_depth + 1)


def _visible_children(regions, parent_path: str) -> list:
    """필터링된 트리에서 parent의 '보이는 자식'을 반환한다.
    중간 노드가 제거된 경우에도 올바른 계층을 유지한다."""
    region_paths = {r.path for r in regions}
    result = []
    for region in regions:
        path = region.path
        if parent_path == ".":
            if path == ".":
                continue
        elif not path.startswith(parent_path + "/"):
            continue
        # parent와 이 region 사이에 다른 region이 없어야 한다
        intermediates = _intermediate_paths(path, parent_path)
        if not any(ip in region_paths for ip in intermediates):
            result.append(region)
    return result


def _intermediate_paths(path: str, parent_path: str) -> list[str]:
    if parent_path == ".":
        parts = path.split("/")
        return ["/".join(parts[:i]) for i in range(1, len(parts))]
    remainder = path[len(parent_path) + 1:]
    parts = remainder.split("/")
    return [parent_path + "/" + "/".join(parts[:i]) for i in range(1, len(parts))]


if __name__ == "__main__":
    main()
