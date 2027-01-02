import requests, os
from datetime import datetime
from zoneinfo import ZoneInfo
from langchain.tools import tool
from repr import HuggingFaceEncoder
from store import QdrantVectorStore

_embeder = None
_vectorDb = None

@tool("search_db", description="This searches query from the database. A well formulated query is a good query")
async def search_db(query: str, references_count: int) -> str:
    if _embeder is None:
        _embeder = HuggingFaceEncoder("Encoder")
        if not os.path.exists("../models/encoders/text"):
            _embeder.download_model(
                model_name="BAAI/bge-m3",
                download_path="../models/encoders/text"
            )
        _embeder.load_model("../models/encoders/text")
    
    query_embed = _embeder.get_embeds(texts=[query])

    if _vectorDb is None:
        _vectorDb = QdrantVectorStore(
            name="Vdb",
            path="../storage/vdb"
        )

    return await _vectorDb.search(
        vector=query_embed,
        collection_name="documents",
        limit=references_count
    )


@tool("get_location", description="Get location which could be helpful.")
def get_location() -> dict:
    response = requests.get("https://ipapi.co/json/", timeout=5)
    response.raise_for_status()
    return response.json()


@tool("check_datetime", description="Check date and time right now")
def check_datetime(timezone: str | None = None) -> str:
    assumed = False
    if not timezone:
        try:
            response = requests.get("https://ipapi.co/json/", timeout=5)
            response.raise_for_status()
            data = response.json()
            tz = ZoneInfo(data.get("timezone") or "UTC")
            assumed = True
        except Exception:
            tz = ZoneInfo("UTC")
            assumed = True
    else:
        try:
            tz = ZoneInfo(timezone)
        except Exception:
            tz = ZoneInfo("UTC")
            assumed = True

    formatted = datetime.now(tz=tz).strftime("It is %I:%M:%S %p of %d %B, %Y.")
    if assumed:
        return f"{formatted} The timezone is assumed as {tz}."
    return formatted