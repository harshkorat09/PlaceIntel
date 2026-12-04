import unittest

from app.main import ChatRequest, chat, health


class PlaceholderChatContractTests(unittest.TestCase):
    def test_chat_accepts_api_identity_fields(self):
        request = ChatRequest(question="Find placement notices", user_id=12, session_id=4)
        self.assertEqual(request.user_id, 12)
        self.assertEqual(request.session_id, 4)

    def test_placeholder_returns_api_answer_sources_shape_without_claiming_retrieval(self):
        response = chat(ChatRequest(question="Find placement notices"))
        self.assertIsInstance(response["answer"], str)
        self.assertTrue(response["answer"])
        self.assertEqual(response["sources"], [])
        self.assertNotIn("source_notice", response)
        self.assertIn("not configured", response["answer"].lower())

    def test_health_identifies_placeholder_service(self):
        self.assertEqual(health(), {"service": "placeintel-chatbot", "status": "ok"})


if __name__ == "__main__":
    unittest.main()
