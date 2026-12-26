import httpx
import numpy as np
from typing import Optional, Dict, Any, List
from app.config import settings


class SemanticCache:
    def __init__(self, threshold: float = 0.88):
        self.threshold = threshold
        self.entries: List[Dict[str, Any]] = []

    async def _get_embedding(self, text: str) -> Optional[np.ndarray]:
        if not settings.GEMINI_API_KEY:
            return None

        url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent"
        headers = {
            "x-goog-api-key": settings.GEMINI_API_KEY,
            "Content-Type": "application/json",
        }
        payload = {
            "content": {"parts": [{"text": text}]}
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(url, headers=headers, json=payload)
                resp.raise_for_status()
                data = resp.json()
                return np.array(data["embedding"]["values"], dtype=np.float32)
        except Exception as e:
            print(f"[Cache Warning] Embedding fail hui: {e}")
            return None

    @staticmethod
    def _cosine_similarity(vec1: np.ndarray, vec2: np.ndarray) -> float:
        norm1 = np.linalg.norm(vec1)
        norm2 = np.linalg.norm(vec2)
        if norm1 == 0 or norm2 == 0:
            return 0.0
        return float(np.dot(vec1, vec2) / (norm1 * norm2))

    async def lookup(self, prompt: str) -> Optional[Dict[str, Any]]:
        if not self.entries:
            return None

        query_vec = await self._get_embedding(prompt)
        if query_vec is None:
            return None

        best_match = None
        best_score = -1.0

        for entry in self.entries:
            score = self._cosine_similarity(query_vec, entry["embedding"])
            if score > best_score:
                best_score = score
                best_match = entry

        if best_match and best_score >= self.threshold:
            print(f"[Cache HIT] Similarity score: {best_score:.4f}")
            return best_match

        return None

    async def store(self, prompt: str, answer: str, provider: str, model_used: str, route_type: str):
        vec = await self._get_embedding(prompt)
        if vec is not None:
            self.entries.append({
                "prompt": prompt,
                "embedding": vec,
                "answer": answer,
                "provider": provider,
                "model_used": model_used,
                "route_type": route_type,
            })


semantic_cache = SemanticCache(threshold=settings.CACHE_SIMILARITY_THRESHOLD)