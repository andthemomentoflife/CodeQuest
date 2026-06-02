from pathlib import Path

from .models import DirectoryInfo, ProjectAnalysis
from .python_parser import parse_python_file

IGNORE_DIRS = {
    ".git", "__pycache__", "node_modules", ".venv", "venv",
    "dist", "build", ".mypy_cache", ".pytest_cache", ".tox",
}


def scan_directory(root_path: str) -> ProjectAnalysis:
    root = Path(root_path).resolve()
    all_dirs = sorted([root] + [p for p in root.rglob("*") if p.is_dir()])
    directories = []

    for dir_path in all_dirs:
        if any(part in IGNORE_DIRS for part in dir_path.parts):
            continue

        depth = 0 if dir_path == root else len(dir_path.relative_to(root).parts)
        relative = "." if dir_path == root else str(dir_path.relative_to(root)).replace("\\", "/")

        py_files = sorted(f for f in dir_path.iterdir() if f.is_file() and f.suffix == ".py")
        files = [parse_python_file(f, root) for f in py_files]

        directories.append(DirectoryInfo(path=relative, depth=depth, files=files))

    return ProjectAnalysis(root=root.name, directories=directories)
