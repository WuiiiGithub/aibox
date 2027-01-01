from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from langchain.chat_models import init_chat_model

router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)

async def mock_function(query: str):
    try:
        model = init_chat_model(
            model="qwen2.5:0.5b",
            model_provider="ollama",
        )
        async for chunk in model.astream(query):
            text = chunk.text if isinstance(chunk.text, str) else str(chunk.content)
            yield text
    except Exception as exc:
        yield exc

@router.get("/stream")
async def stream(query: str):
    return StreamingResponse(
        mock_function(query),
        media_type="text/plain"
    )