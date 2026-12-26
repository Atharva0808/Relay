from typing import List, Optional
from pydantic import BaseModel


class Message(BaseModel):
    role: str  # "user", "system", ya "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: List[Message]
    temperature: Optional[float] = 0.7
    bypass_cache: Optional[bool] = False


class ChatResponse(BaseModel):
    answer: str
    provider: str
    model_used: str
    route_type: str
    cache_hit: bool
    fallback_used: bool
    latency_ms: float