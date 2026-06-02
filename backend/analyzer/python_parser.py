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


def parse_with_locations(file_path: Path) -> dict:
    """클래스·함수의 줄 번호를 포함한 상세 파싱 결과를 반환한다."""
    try:
        source = file_path.read_text(encoding="utf-8")
        tree = ast.parse(source)
    except Exception:
        return {"path": file_path.name, "content": "", "classes": [], "functions": []}

    classes = []
    functions = []

    for node in ast.iter_child_nodes(tree):
        if isinstance(node, ast.ClassDef):
            methods = [
                {
                    "name": m.name,
                    "start_line": m.lineno,
                    "end_line": m.end_lineno or m.lineno,
                }
                for m in ast.iter_child_nodes(node)
                if isinstance(m, (ast.FunctionDef, ast.AsyncFunctionDef))
            ]
            classes.append({
                "name": node.name,
                "start_line": node.lineno,
                "end_line": node.end_lineno or node.lineno,
                "methods": methods,
            })
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            functions.append({
                "name": node.name,
                "start_line": node.lineno,
                "end_line": node.end_lineno or node.lineno,
            })

    return {
        "path": file_path.name,
        "content": source,
        "classes": classes,
        "functions": functions,
    }
