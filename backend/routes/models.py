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

async def retriever(query: str):
    try:
        async for chunk in searcher.stream(query):
            text = chunk.text if isinstance(chunk.text, str) else str(chunk.content)
            yield json.dumps({"content": text, "refs": []})
    except Exception as exc:
        yield json.dumps({"error": exc}) 

@router.get("/stream")
async def retriever(query: str):
    return StreamingResponse(
        retriever(query),
        media_type="application/json"
    )