from pydantic import BaseModel

from ..world.models import GameWorld, Region


class Message(BaseModel):
    role: str
    content: str


class NPCContext(BaseModel):
    npc_name: str
    region: Region
    world: GameWorld
    project_root: str


class ChatRequest(BaseModel):
    user_message: str
    history: list[Message] = []
