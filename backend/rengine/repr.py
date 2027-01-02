import os
from typing import Any, Sequence
from .exceptions import ModelInitializationError
from sentence_transformers import SentenceTransformer

class HuggingFaceEncoder:
    def __init__(self, name: str):
        self.name = name
        self._model: Any = None

    def load_model(self, model_name: str, cache_folder: str):
        try:
            os.makedirs(cache_folder, exist_ok=True)
            self._model = SentenceTransformer(
                model_name,
                cache_folder=cache_folder,
            )
        except Exception as e:
            raise ModelInitializationError(
                f"Failed to load or download model {model_name!r}."
            ) from e

    def get_embeds(self, texts: Sequence[str]):
        if self._model is None:
            raise ModelInitializationError("Model not found or not initialized.")

        embeddings = self._model.encode(texts)
        return embeddings
