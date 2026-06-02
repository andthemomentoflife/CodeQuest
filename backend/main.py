from contextlib import asynccontextmanager
from dataclasses import dataclass, field

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from .analyzer.directory_scanner import scan_directory
from .analyzer.models import ProjectAnalysis
from .analyzer.python_parser import parse_with_locations
from .npc.chat_handler import chat_with_npc
from .npc.models import ChatRequest, Message, NPCContext
from .npc.npc_describer import generate_npc_description
from .quest.models import Quest, QuestAnswer, UserProgress
from .quest.progress_manager import complete_quest
from .quest.quest_generator import generate_quests
from .quest.quest_validator import validate_quest
from .world.models import GameWorld
from .world.world_builder import build_world


@dataclass
class AppState:
    analysis: ProjectAnalysis | None = None
    world: GameWorld | None = None
    quests: list[Quest] = field(default_factory=list)
    progress: UserProgress = field(default_factory=UserProgress)
    project_root: str = ""


state = AppState()


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(title="CodeQuest API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    project_path: str


def _require_world() -> GameWorld:
    if not state.world:
        raise HTTPException(404, "프로젝트가 분석되지 않았습니다. POST /analyze를 먼저 호출하세요.")
    return state.world


def _require_region(region_id: str):
    world = _require_world()
    region = next((r for r in world.regions if r.id == region_id), None)
    if not region:
        raise HTTPException(404, f"지역 '{region_id}'를 찾을 수 없습니다.")
    return region


# ── 분석 ──────────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/analyze")
def analyze_project(request: AnalyzeRequest):
    analysis = scan_directory(request.project_path)
    world = build_world(analysis)
    state.analysis = analysis
    state.world = world
    state.project_root = request.project_path
    state.quests = []
    state.progress = UserProgress()
    return world


@app.get("/world")
def get_world():
    return _require_world()


@app.get("/file")
def get_file(path: str):
    if not state.project_root:
        raise HTTPException(404, "프로젝트가 분석되지 않았습니다.")
    from pathlib import Path as _Path
    root = _Path(state.project_root).resolve()
    target = (root / path).resolve()
    if not str(target).startswith(str(root)):
        raise HTTPException(403, "접근 불가")
    if not target.exists():
        raise HTTPException(404, f"파일 없음: {path}")
    return parse_with_locations(target)


# ── NPC ───────────────────────────────────────────────

@app.get("/npc/{region_id}/description")
async def npc_description(region_id: str):
    region = _require_region(region_id)

    async def stream():
        async for chunk in generate_npc_description(region, state.world):
            yield chunk

    return StreamingResponse(stream(), media_type="text/plain; charset=utf-8")


@app.post("/npc/{region_id}/chat")
async def npc_chat(region_id: str, request: ChatRequest):
    region = _require_region(region_id)
    ctx = NPCContext(
        npc_name=region.npc_name,
        region=region,
        world=state.world,
        project_root=state.project_root,
    )
    response_text = await chat_with_npc(ctx, request.user_message, request.history)
    return {"response": response_text}


# ── 퀘스트 ────────────────────────────────────────────

@app.post("/quest/generate")
async def generate_quest_list():
    if not state.world or not state.analysis:
        raise HTTPException(404, "프로젝트가 분석되지 않았습니다.")
    quests = await generate_quests(state.world, state.analysis)
    state.quests = quests
    state.progress = UserProgress(incomplete_quests=[q.id for q in quests])
    return {"quests": [q.model_dump() for q in quests]}


@app.get("/quest/list")
def list_quests():
    return {"quests": [q.model_dump() for q in state.quests]}


@app.post("/quest/{quest_id}/submit")
def submit_quest(quest_id: str, answer: QuestAnswer):
    quest = next((q for q in state.quests if q.id == quest_id), None)
    if not quest:
        raise HTTPException(404, f"퀘스트 '{quest_id}'를 찾을 수 없습니다.")
    result = validate_quest(quest, answer)
    if result.is_correct:
        state.progress = complete_quest(quest_id, quest.xp_reward, state.progress)
        result = result.model_copy(update={"total_xp": state.progress.total_xp})
    return result


@app.get("/quest/progress")
def get_progress():
    return state.progress
