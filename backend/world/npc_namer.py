def generate_npc_name(dir_path: str) -> str:
    dir_name = dir_path.split("/")[-1]
    words = dir_name.replace("-", "_").split("_")
    title = " ".join(w.upper() if len(w) <= 3 else w.title() for w in words)
    return f"{title} Guardian"
