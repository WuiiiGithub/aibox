import json
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from langchain.chat_models import init_chat_model
from langchain.agents import create_agent
import rengine.tools as tools

router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)

searcher = create_agent(
    model=init_chat_model(
        model="qwen2.5:0.5b",
        model_provider="ollama",
    ),
    tools=[
        tools.search_db
    ],
    system_prompt="Search for good enough responses to provide it to the query"
)

async def _streamer(query: str):
    try:
        content = searcher.astream({
            "messages": [
                {
                    "role": "user",
                    "content": query
                }
            ]
        })
        async for chunk in content:
            msgs = (chunk.get("model") or {}).get("messages") or []
            text = msgs[-1].content if msgs else ""
            if isinstance(text, str) and text:
                yield json.dumps({"content": text, "refs": []}) + "\n"
    except Exception as exc:
        yield json.dumps({"error": str(exc)}) + "\n"

@router.get("/stream")
async def retriever(query: str):
    return StreamingResponse(
        _streamer(query),
        media_type="application/json"
    )