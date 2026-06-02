from pydantic import BaseModel


class Building(BaseModel):
    id: str
    name: str
    emoji: str
    file_path: str
    type: str
    classes: list[str] = []
    functions: list[str] = []


class Region(BaseModel):
    id: str
    name: str
    level: str
    emoji: str
    path: str
    depth: int
    buildings: list[Building]
    npc_name: str
    children: list[str]


class GameWorld(BaseModel):
    world_name: str
    regions: list[Region]
