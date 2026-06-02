import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent / ".env")

BASE_URL = os.environ.get("BASE_URL", "")
VLLM_MODEL = os.environ.get("VLLM_MODEL", "openai/gpt-oss-120b")

if not BASE_URL:
    raise RuntimeError(
        "BASE_URL이 설정되지 않았습니다.\n"
        ".env.example을 .env로 복사한 뒤 vLLM 서버 주소를 입력하세요.\n"
        "  cp .env.example .env\n"
        "예: BASE_URL=http://localhost:8000/v1"
    )
