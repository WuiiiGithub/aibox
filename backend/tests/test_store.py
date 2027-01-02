"""AI-generated unit tests for QdrantVectorStore.search.

They verify forwarding the vector/filter/limit, threshold-based result filtering,
payload extraction (including absent payloads), and empty-result behavior using
a mocked Qdrant client without network access or a persistent local database.
"""

import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

from qdrant_client import models
from qdrant_client.http.exceptions import ResponseHandlingException

from rengine.exceptions import QdrantConnectionError
from rengine.store import QdrantVectorStore


class QdrantVectorStoreTests(unittest.IsolatedAsyncioTestCase):
    async def test_search_filters_scores_and_returns_payload_fields(self):
        points = [
            SimpleNamespace(
                score=0.9,
                payload={"content": "above threshold", "metadata": {"source": "a"}},
            ),
            SimpleNamespace(score=0.4, payload={"content": "below threshold"}),
            SimpleNamespace(score=0.5, payload=None),
        ]
        vector_store = QdrantVectorStore.__new__(QdrantVectorStore)
        vector_store.name = "test"
        vector_store.client = Mock()
        vector_store.client.query_points = AsyncMock(
            return_value=SimpleNamespace(points=points)
        )
        query_filter = models.Filter(
            must=[
                models.FieldCondition(
                    key="category",
                    match=models.MatchValue(value="book"),
                )
            ]
        )

        results = await vector_store.search(
            vector=[0.1, 0.2],
            collection_name="documents",
            filter=query_filter,
            limit=3,
            threshold=0.5,
        )

        self.assertEqual(
            results,
            [
                {
                    "content": "above threshold",
                    "metadata": {"source": "a"},
                    "score": 0.9,
                },
                {"content": None, "metadata": None, "score": 0.5},
            ],
        )
        vector_store.client.query_points.assert_awaited_once_with(
            collection_name="documents",
            query=[0.1, 0.2],
            query_filter=query_filter,
            limit=3,
            with_payload=True,
        )

    async def test_search_returns_empty_list_when_qdrant_has_no_points(self):
        vector_store = QdrantVectorStore.__new__(QdrantVectorStore)
        vector_store.name = "test"
        vector_store.client = Mock()
        vector_store.client.query_points = AsyncMock(
            return_value=SimpleNamespace(points=[])
        )

        results = await vector_store.search(
            vector=[0.1, 0.2],
            collection_name="documents",
        )

        self.assertEqual(results, [])

    async def test_search_wraps_qdrant_transport_failure(self):
        vector_store = QdrantVectorStore.__new__(QdrantVectorStore)
        vector_store.name = "test"
        vector_store.client = Mock()
        vector_store.client.query_points = AsyncMock(
            side_effect=ResponseHandlingException(RuntimeError("connection refused"))
        )

        with self.assertRaises(QdrantConnectionError) as raised:
            await vector_store.search(
                vector=[0.1, 0.2],
                collection_name="documents",
            )

        self.assertEqual(raised.exception.code, "vector_store_unavailable")
        self.assertIsInstance(raised.exception.__cause__, ResponseHandlingException)


if __name__ == "__main__":
    unittest.main()
