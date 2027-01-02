import requests
from datetime import datetime
from zoneinfo import ZoneInfo
from langchain.tools import tool
from .retriever import RAGRetriever

_retriever = RAGRetriever()

@tool("search_db", description="This searches query from the database. A well formulated query is a good query")
async def search_db(query: str, references_count: int) -> list[dict]:
    return await _retriever.search(query, references_count)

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