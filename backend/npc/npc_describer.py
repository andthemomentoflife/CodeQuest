from collections.abc import AsyncGenerator
from pathlib import Path
from string import Template

from openai import AsyncOpenAI

from ..world.models import GameWorld, Region


def _load_prompt() -> Template:
    path = Path(__file__).parent.parent / "prompts" / "npc_description.txt"
    return Template(path.read_text(encoding="utf-8"))


async def generate_npc_description(region: Region, world: GameWorld) -> AsyncGenerator[str, None]:
    from ..config import BASE_URL, VLLM_MODEL

    all_classes = list(dict.fromkeys(c for b in region.buildings for c in b.classes))
    all_functions = list(dict.fromkeys(f for b in region.buildings for f in b.functions))

    prompt = _load_prompt().substitute(
        npc_name=region.npc_name,
        region_name=region.name,
        level=region.level,
        building_names=", ".join(b.name for b in region.buildings) or "없음",
        class_names=", ".join(all_classes[:10]) or "없음",
        function_names=", ".join(all_functions[:10]) or "없음",
    )

    client = AsyncOpenAI(base_url=BASE_URL, api_key="EMPTY")
    stream = await client.chat.completions.create(
        model=VLLM_MODEL,
        messages=[{"role": "user", "content": prompt}],
        max_tokens=512,
        temperature=1.0,
        stream=True,
    )
    async for chunk in stream:
        if chunk.choices and chunk.choices[0].delta.content:
            yield chunk.choices[0].delta.content
