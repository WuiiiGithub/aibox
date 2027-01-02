"""AI-generated tests for the existing FastAPI chat stream.

They verify streamed model content and error serialization without
initializing LangChain or Ollama.
"""

import json
import sys
import types
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from fastapi.responses import StreamingResponse


def _tool_stub(name, description):
    def decorate(function):
        return function

    return decorate


langchain_module = types.ModuleType("langchain")
langchain_tools_module = types.ModuleType("langchain.tools")
langchain_agents_module = types.ModuleType("langchain.agents")
langchain_chat_models_module = types.ModuleType("langchain.chat_models")
setattr(langchain_tools_module, "tool", _tool_stub)
setattr(langchain_agents_module, "create_agent", lambda **kwargs: SimpleNamespace())
setattr(langchain_chat_models_module, "init_chat_model", lambda **kwargs: object())
setattr(langchain_module, "tools", langchain_tools_module)
sys.modules["langchain"] = langchain_module
sys.modules["langchain.tools"] = langchain_tools_module
sys.modules["langchain.agents"] = langchain_agents_module
sys.modules["langchain.chat_models"] = langchain_chat_models_module

if "sentence_transformers" not in sys.modules:
    sentence_transformers_stub = types.ModuleType("sentence_transformers")
    setattr(sentence_transformers_stub, "SentenceTransformer", object())
    sys.modules["sentence_transformers"] = sentence_transformers_stub

from routes.models import retriever


class FakeAgent:
    def __init__(self, error=None):
        self.error = error
        self.input = None

    async def astream(self, input):
        self.input = input
        if self.error is not None:
            raise self.error
        yield {
            "model": {
                "messages": [SimpleNamespace(content="token")]
            }
        }


class ChatRouteTests(unittest.IsolatedAsyncioTestCase):
    async def test_route_streams_json_content_chunks(self):
        agent = FakeAgent()
        with patch("routes.models.searcher", agent):
            response = await retriever("question")
            chunks = [chunk async for chunk in response.body_iterator]

        self.assertIsInstance(response, StreamingResponse)
        self.assertEqual(response.media_type, "application/json")
        self.assertEqual(
            agent.input,
            {"messages": [{"role": "user", "content": "question"}]},
        )
        self.assertEqual(
            [json.loads(chunk) for chunk in chunks],
            [{"content": "token", "refs": []}],
        )

    async def test_route_serializes_agent_error(self):
        with patch(
            "routes.models.searcher",
            FakeAgent(error=RuntimeError("upstream failed")),
        ):
            response = await retriever("question")
            chunks = [chunk async for chunk in response.body_iterator]

        self.assertEqual([json.loads(chunk) for chunk in chunks], [{"error": "upstream failed"}])


if __name__ == "__main__":
    unittest.main()
