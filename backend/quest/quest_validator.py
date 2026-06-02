from .models import Quest, QuestAnswer, ValidationResult


def _file_name(path: str) -> str:
    return path.split("/")[-1]


def validate_quest(quest: Quest, user_answer: QuestAnswer) -> ValidationResult:
    answer_lower = user_answer.answer.lower()

    candidates = {quest.target.name.lower()}
    if quest.target.file_path:
        candidates.add(quest.target.file_path.lower())
        candidates.add(_file_name(quest.target.file_path).lower())

    is_correct = any(c in answer_lower or answer_lower in c for c in candidates)

    xp_gained = quest.xp_reward if is_correct else 0
    feedback = "정답입니다! 탐험을 계속하세요." if is_correct else "아직 찾지 못했군요. 다시 도전해보세요."

    return ValidationResult(
        is_correct=is_correct,
        xp_gained=xp_gained,
        total_xp=xp_gained,
        feedback=feedback,
    )
