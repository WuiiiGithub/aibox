import os
from sentence_transformers import SentenceTransformer
from typing import Sequence
from exceptions import ModelInitializationError

class HuggingFaceEncoder:
    def __init__(self, name: str):
        self.name = name
        self.model = None

    def download_model(self, model_name: str, download_path: str):
        try:
            os.makedirs(download_path)
            print("Downloading Model:", model_name)
            self.model = SentenceTransformer(
                model_name, 
                cache_folder=download_path
            )
            print("Model Downloaded Successfully")
        except Exception as e:
            print("Error downloading the model:", e)
            raise ModelInitializationError("Failed to download the model.")

    def load_model(self, model_path: str):
        try:
            print("Loading Model from Path:", model_path)
            self.model = SentenceTransformer(model_path)
            print("Model Loaded Successfully")
        except Exception as e:
            print("Error loading the model from path:", e)
            raise ModelInitializationError("Failed to load the model from the specified path.")

    def get_embeds(self, texts: Sequence[str]):
        if not self.model:
            raise ModelInitializationError("Model not found or not initialized.")

        embeddings = self.model.encode(texts)
        return embeddings
