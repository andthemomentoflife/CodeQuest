from .models import Quest, QuestAnswer, ValidationResult


def validate_quest(quest: Quest, user_answer: QuestAnswer) -> ValidationResult:
    answer_lower = user_answer.answer.lower()

    if quest.type == "Beginner":
        is_correct = quest.target.name.lower() in answer_lower or bool(
            quest.target.file_path and quest.target.file_path.lower() in answer_lower
        )
    else:
        # Exploration / Structure: 정답 키워드 포함 여부로 판단
        is_correct = quest.target.name.lower() in answer_lower

    xp_gained = quest.xp_reward if is_correct else 0
    feedback = "정답입니다! 탐험을 계속하세요." if is_correct else f"아직 찾지 못했군요. 힌트: {quest.target.name}을(를) 찾아보세요."

    return ValidationResult(
        is_correct=is_correct,
        xp_gained=xp_gained,
        total_xp=xp_gained,
        feedback=feedback,
    )
