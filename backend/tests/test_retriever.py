"""AI-generated tests for the RAG retriever and Hugging Face encoder.

They verify lazy one-time initialization, backend-relative storage/cache paths,
single-vector embedding conversion, and model initialization errors. All model
and vector-store calls are mocked so tests do not download models or persist data.
"""

import os
import sys
import tempfile
import types
import unittest
from unittest.mock import AsyncMock, Mock, call, patch, sentinel

# Keep the test suite independent from the heavyweight model runtime.
sentence_transformers_stub = types.ModuleType("sentence_transformers")
setattr(sentence_transformers_stub, "SentenceTransformer", Mock())
sys.modules["sentence_transformers"] = sentence_transformers_stub

from rengine.exceptions import ModelInitializationError
from rengine.repr import HuggingFaceEncoder
from rengine.retriever import BACKEND_ROOT, RAGRetriever


class FakeEmbeddings:
    def tolist(self):
        return [[0.1, 0.2, 0.3]]


class RAGRetrieverTests(unittest.IsolatedAsyncioTestCase):
    async def test_initializes_once_and_keeps_storage_under_backend_root(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            backend_root = os.path.abspath(temp_dir)
            encoder = Mock()
            encoder.get_embeds.return_value = FakeEmbeddings()
            vector_db = Mock()
            vector_db.search = AsyncMock(return_value=[{"content": "result"}])

            with (
                patch("rengine.retriever.HuggingFaceEncoder", return_value=encoder) as encoder_factory,
                patch("rengine.retriever.QdrantVectorStore", return_value=vector_db) as store_factory,
            ):
                retriever = RAGRetriever(backend_root=backend_root)
                first = await retriever.search("first query", 3)
                second = await retriever.search("second query", 4)

            self.assertEqual(first, [{"content": "result"}])
            self.assertEqual(second, [{"content": "result"}])
            encoder_factory.assert_called_once_with("Encoder")
            encoder.load_model.assert_called_once_with(
                model_name="BAAI/bge-m3",
                cache_folder=os.path.join(backend_root, "models", "encoders", "text"),
            )
            store_factory.assert_called_once_with(
                name="Vdb",
                path=os.path.join(backend_root, "storage", "vdb"),
            )
            self.assertTrue(
                os.path.isdir(os.path.join(backend_root, "storage", "vdb"))
            )
            vector_db.search.assert_has_awaits(
                [
                    call(vector=[0.1, 0.2, 0.3], collection_name="documents", limit=3),
                    call(vector=[0.1, 0.2, 0.3], collection_name="documents", limit=4),
                ]
            )

    async def test_failed_model_initialization_does_not_create_vector_store(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            encoder = Mock()
            encoder.load_model.side_effect = ModelInitializationError("model unavailable")

            with (
                patch("rengine.retriever.HuggingFaceEncoder", return_value=encoder),
                patch("rengine.retriever.QdrantVectorStore") as store_factory,
            ):
                retriever = RAGRetriever(backend_root=temp_dir)

                with self.assertRaises(ModelInitializationError):
                    await retriever.search("query", 5)

            store_factory.assert_not_called()

    def test_default_paths_are_anchored_to_backend_not_process_cwd(self):
        original_cwd = os.getcwd()
        with tempfile.TemporaryDirectory() as temp_dir:
            try:
                os.chdir(temp_dir)
                retriever = RAGRetriever()
            finally:
                os.chdir(original_cwd)

        self.assertEqual(retriever.backend_root, BACKEND_ROOT)
        expected_backend_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.assertEqual(BACKEND_ROOT, expected_backend_root)
        self.assertEqual(
            retriever.encoder_cache_dir,
            os.path.join(BACKEND_ROOT, "models", "encoders", "text"),
        )
        self.assertEqual(
            retriever.vector_store_path,
            os.path.join(BACKEND_ROOT, "storage", "vdb"),
        )

    def test_encoder_without_loaded_model_raises_initialization_error(self):
        encoder = HuggingFaceEncoder("Encoder")

        with self.assertRaises(ModelInitializationError):
            encoder.get_embeds(["query"])

    def test_model_cache_is_created_at_the_requested_absolute_path(self):
        with tempfile.TemporaryDirectory() as temp_dir:
            cache_path = os.path.join(temp_dir, "models", "encoders", "text")
            with patch(
                "rengine.repr.SentenceTransformer", return_value=sentinel.model
            ) as sentence_transformer:
                encoder = HuggingFaceEncoder("Encoder")
                encoder.load_model("BAAI/bge-m3", cache_folder=cache_path)

            self.assertTrue(os.path.isdir(cache_path))
            sentence_transformer.assert_called_once_with(
                "BAAI/bge-m3",
                cache_folder=cache_path,
            )
            self.assertIs(encoder._model, sentinel.model)


if __name__ == "__main__":
    unittest.main()
