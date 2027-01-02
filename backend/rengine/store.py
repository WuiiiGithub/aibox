from urllib.parse import urlparse
import qdrant_client
from qdrant_client import models
from .exceptions import QdrantConnectionError

class QdrantVectorStore:
    def __init__(
        self,
        name: str,
        url: str | None = None,
        path: str | None = None,
    ):
        self.name = name

        try:
            if path:
                self.client = qdrant_client.AsyncQdrantClient(path=path)
            else:
                parsed = urlparse(url or "http://localhost:6333")
                hostname = parsed.hostname or "localhost"
                port = parsed.port or 6333
                self.client = qdrant_client.AsyncQdrantClient(
                    host=hostname,
                    port=port,
                )
        except Exception as e:
            raise QdrantConnectionError("An error occurred during connection.") from e

    async def search(
        self,
        vector: list[float],
        collection_name: str,
        filter: models.Filter | None = None,
        limit: int = 5,
        threshold: float = 0.5
    ):
        try:
            results = await self.client.query_points(
                collection_name=collection_name,
                query=vector,
                query_filter=filter,
                limit=limit,
                with_payload=True,
            )
        except Exception as exc:
            raise QdrantConnectionError("Qdrant search failed.") from exc

        response = []
        for point in results.points:
            if point.score >= threshold:
                payload = point.payload or {}
                response.append({
                    "content": payload.get("content"),
                    "metadata": payload.get("metadata"),
                    "score": point.score
                })

        return response