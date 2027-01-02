"""AI-generated test for the LangChain-facing RAG search tool.

It verifies search delegation. A lightweight LangChain decorator stub avoids
loading model integrations.
"""

import sys
import types
import unittest
from unittest.mock import AsyncMock, patch


def _tool_stub(name, description):
    def decorate(function):
        return function

    return decorate


langchain_module = types.ModuleType("langchain")
langchain_tools_module = types.ModuleType("langchain.tools")
setattr(langchain_tools_module, "tool", _tool_stub)
setattr(langchain_module, "tools", langchain_tools_module)
sys.modules["langchain"] = langchain_module
sys.modules["langchain.tools"] = langchain_tools_module

if "sentence_transformers" not in sys.modules:
    sentence_transformers_stub = types.ModuleType("sentence_transformers")
    setattr(sentence_transformers_stub, "SentenceTransformer", object())
    sys.modules["sentence_transformers"] = sentence_transformers_stub

from rengine import tools


class RAGToolTests(unittest.IsolatedAsyncioTestCase):
    async def test_search_db_forwards_query_and_reference_count(self):
        expected = [{"content": "result"}]

        with patch.object(
            tools._retriever,
            "search",
            new=AsyncMock(return_value=expected),
        ) as search:
            result = await tools.search_db("test query", 4)

        self.assertEqual(result, expected)
        search.assert_awaited_once_with("test query", 4)


if __name__ == "__main__":
    unittest.main()
