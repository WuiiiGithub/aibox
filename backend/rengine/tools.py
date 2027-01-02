from langchain.tools import tool
from .retriever import RAGRetriever

_retriever = RAGRetriever()

@tool("search_db", description="This searches query from the database. A well formulated query is a good query")
async def search_db(query: str, references_count: int) -> list[dict]:
    return await _retriever.search(query, references_count)