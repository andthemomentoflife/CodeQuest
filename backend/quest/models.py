from pydantic import BaseModel


class QuestTarget(BaseModel):
    type: str
    name: str
    file_path: str | None = None
    region_path: str | None = None


class Quest(BaseModel):
    id: str
    type: str
    title: str
    description: str
    target: QuestTarget
    xp_reward: int
    status: str = "incomplete"


class QuestAnswer(BaseModel):
    quest_id: str
    answer: str


class ValidationResult(BaseModel):
    is_correct: bool
    xp_gained: int
    total_xp: int
    feedback: str


class UserProgress(BaseModel):
    total_xp: int = 0
    completed_quests: list[str] = []
    incomplete_quests: list[str] = []
