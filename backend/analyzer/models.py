from pydantic import BaseModel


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
