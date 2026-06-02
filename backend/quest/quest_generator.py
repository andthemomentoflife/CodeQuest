import json
import re
from pathlib import Path
from string import Template

from openai import AsyncOpenAI

from ..analyzer.models import ProjectAnalysis
from ..world.models import GameWorld
from .models import Quest, QuestTarget


def _load_prompt() -> Template:
    path = Path(__file__).parent.parent / "prompts" / "quest_generation.txt"
    return Template(path.read_text(encoding="utf-8"))


def _world_summary(world: GameWorld) -> str:
    lines = [f"프로젝트: {world.world_name}"]
    for region in world.regions[:20]:
        buildings = ", ".join(b.name for b in region.buildings) or "없음"
        classes = ", ".join(dict.fromkeys(c for b in region.buildings for c in b.classes)) or "없음"
        functions = ", ".join(dict.fromkeys(f for b in region.buildings for f in b.functions)) or "없음"
        lines.append(f"\n{region.emoji} {region.name} ({region.level})")
        lines.append(f"  건물: {buildings}")
        lines.append(f"  클래스: {classes}")
        lines.append(f"  주요 함수: {functions}")
    return "\n".join(lines)


def _fallback_quests(world: GameWorld) -> list[Quest]:
    quests: list[Quest] = []
    qid = 1
    for region in world.regions:
        for building in region.buildings:
            if building.functions and qid <= 7:
                quests.append(Quest(
                    id=f"q_{qid:03d}",
                    type="Beginner",
                    title=f"{building.functions[0]} 함수를 찾아라",
                    description=f"{building.functions[0]} 함수가 어느 건물에 있는지 찾아보세요.",
                    target=QuestTarget(type="function", name=building.functions[0], file_path=building.file_path),
                    xp_reward=50,
                ))
                qid += 1
    return quests


async def generate_quests(world: GameWorld, analysis: ProjectAnalysis) -> list[Quest]:
    from ..config import BASE_URL, VLLM_MODEL

    prompt = _load_prompt().substitute(world_summary=_world_summary(world))

    try:
        client = AsyncOpenAI(base_url=BASE_URL, api_key="EMPTY")
        response = await client.chat.completions.create(
            model=VLLM_MODEL,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2048,
            temperature=1.0,
        )
        text = response.choices[0].message.content or ""
        json_match = re.search(r"\{.*\}", text, re.DOTALL)
        if not json_match:
            return _fallback_quests(world)
        data = json.loads(json_match.group())
        return [Quest.model_validate(q) for q in data.get("quests", [])]
    except Exception:
        return _fallback_quests(world)
