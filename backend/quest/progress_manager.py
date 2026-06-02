from pathlib import Path

from .models import UserProgress


def load_progress(save_path: str) -> UserProgress:
    path = Path(save_path)
    if not path.exists():
        return UserProgress()
    return UserProgress.model_validate_json(path.read_text(encoding="utf-8"))


def save_progress(progress: UserProgress, save_path: str) -> None:
    Path(save_path).write_text(progress.model_dump_json(indent=2), encoding="utf-8")


def complete_quest(quest_id: str, xp_reward: int, progress: UserProgress) -> UserProgress:
    if quest_id in progress.completed_quests:
        return progress
    return UserProgress(
        total_xp=progress.total_xp + xp_reward,
        completed_quests=progress.completed_quests + [quest_id],
        incomplete_quests=[q for q in progress.incomplete_quests if q != quest_id],
    )
