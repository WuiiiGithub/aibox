import os

from .repr import HuggingFaceEncoder
from .store import QdrantVectorStore

BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class RAGRetriever:
    def __init__(self, backend_root: str | None = None):
        self.backend_root = os.path.abspath(backend_root or BACKEND_ROOT)
        self.encoder_cache_dir = os.path.join(
            self.backend_root, "models", "encoders", "text"
        )
        self.vector_store_path = os.path.join(self.backend_root, "storage", "vdb")
        self._encoder: HuggingFaceEncoder | None = None
        self._vector_db: QdrantVectorStore | None = None

    async def search(self, query: str, references_count: int) -> list[dict]:
        if self._encoder is None:
            encoder = HuggingFaceEncoder("Encoder")
            encoder.load_model(
                model_name="BAAI/bge-m3",
                cache_folder=self.encoder_cache_dir,
            )
            self._encoder = encoder

        if self._vector_db is None:
            os.makedirs(self.vector_store_path, exist_ok=True)
            self._vector_db = QdrantVectorStore(
                name="Vdb",
                path=self.vector_store_path,
            )

        embeddings = self._encoder.get_embeds(texts=[query])
        vector = embeddings.tolist()[0]
        return await self._vector_db.search(
            vector=vector,
            collection_name="documents",
            limit=references_count,
        )
