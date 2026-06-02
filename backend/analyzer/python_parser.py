import ast
from pathlib import Path

from .models import FileInfo


def parse_python_file(file_path: Path, root_path: Path) -> FileInfo:
    relative_path = str(file_path.relative_to(root_path)).replace("\\", "/")

    try:
        source = file_path.read_text(encoding="utf-8")
        tree = ast.parse(source)
    except Exception:
        return FileInfo(name=file_path.name, path=relative_path, classes=[], functions=[])

    classes = [node.name for node in ast.walk(tree) if isinstance(node, ast.ClassDef)]
    functions = [
        node.name
        for node in ast.walk(tree)
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
    ]

    return FileInfo(name=file_path.name, path=relative_path, classes=classes, functions=functions)
