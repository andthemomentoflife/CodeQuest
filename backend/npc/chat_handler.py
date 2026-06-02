import json
from pathlib import Path
from string import Template

from openai import AsyncOpenAI

from .models import Message, NPCContext
from .tools import TOOLS, execute_tool

MAX_HISTORY = 20


def _load_system_prompt() -> Template:
    path = Path(__file__).parent.parent / "prompts" / "npc_chat_system.txt"
    return Template(path.read_text(encoding="utf-8"))


async def chat_with_npc(ctx: NPCContext, user_message: str, history: list[Message]) -> str:
    from ..config import BASE_URL, VLLM_MODEL

    all_classes = list(dict.fromkeys(c for b in ctx.region.buildings for c in b.classes))
    all_functions = list(dict.fromkeys(f for b in ctx.region.buildings for f in b.functions))

    system_prompt = _load_system_prompt().substitute(
        npc_name=ctx.npc_name,
        region_name=ctx.region.name,
        level=ctx.region.level,
        building_names=", ".join(b.name for b in ctx.region.buildings) or "없음",
        class_names=", ".join(all_classes[:10]) or "없음",
        function_names=", ".join(all_functions[:10]) or "없음",
        project_root=ctx.project_root,
    )

    messages: list[dict] = [{"role": "system", "content": system_prompt}]
    messages += [{"role": m.role, "content": m.content} for m in history[-MAX_HISTORY:]]
    messages.append({"role": "user", "content": user_message})

    client = AsyncOpenAI(base_url=BASE_URL, api_key="EMPTY")

    while True:
        response = await client.chat.completions.create(
            model=VLLM_MODEL,
            messages=messages,
            tools=TOOLS,
            max_tokens=2048,
            temperature=1.0,
        )

        choice = response.choices[0]

        if choice.finish_reason == "tool_calls" and choice.message.tool_calls:
            # 어시스턴트 메시지(tool_calls 포함) 히스토리에 추가
            messages.append({
                "role": "assistant",
                "content": choice.message.content,
                "tool_calls": [
                    {
                        "id": tc.id,
                        "type": "function",
                        "function": {"name": tc.function.name, "arguments": tc.function.arguments},
                    }
                    for tc in choice.message.tool_calls
                ],
            })
            # 각 tool 결과를 히스토리에 추가
            for tc in choice.message.tool_calls:
                tool_input = json.loads(tc.function.arguments)
                result = execute_tool(tc.function.name, tool_input, ctx.project_root, ctx.world)
                messages.append({
                    "role": "tool",
                    "tool_call_id": tc.id,
                    "content": result,
                })
        else:
            return choice.message.content or ""
