DEPTH_TO_LEVEL: dict[int, tuple[str, str]] = {
    1: ("Country", "🌎"),
    2: ("Kingdom", "🏰"),
    3: ("City", "🏙️"),
    4: ("District", "🏘️"),
}

DEFAULT_LEVEL = ("Village", "🌲")


def depth_to_level(depth: int) -> tuple[str, str]:
    return DEPTH_TO_LEVEL.get(depth, DEFAULT_LEVEL)


def dir_name_to_region_name(dir_path: str, level: str) -> str:
    dir_name = dir_path.split("/")[-1]
    words = dir_name.replace("-", "_").split("_")
    title = " ".join(w.upper() if len(w) <= 3 else w.title() for w in words)
    return f"{title} {level}"
