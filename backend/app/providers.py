import httpx
from typing import List, Dict, Tuple
from fastapi import HTTPException
from app.config import settings
from app.schemas import Message

PROVIDER_URLS = {
    "groq": "https://api.groq.com/openai/v1/chat/completions",
    "gemini": "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
}


def _get_api_key(provider: str) -> str:
    if provider == "groq":
        return settings.GROQ_API_KEY
    if provider == "gemini":
        return settings.GEMINI_API_KEY
    return ""


async def call_with_fallback(
    chain: List[Dict[str, str]],
    messages: List[Message],
    temperature: float,
) -> Tuple[str, str, str, bool]:
    formatted_messages = [{"role": m.role, "content": m.content} for m in messages]
    errors = []

    for index, target in enumerate(chain):
        provider = target["provider"]
        model = target["model"]
        api_key = _get_api_key(provider)

        if not api_key or "yahan_apni" in api_key:
            errors.append(f"{provider}: API key missing hai")
            continue

        url = PROVIDER_URLS[provider]
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": model,
            "messages": formatted_messages,
            "temperature": temperature,
        }

        try:
            async with httpx.AsyncClient(timeout=settings.REQUEST_TIMEOUT) as client:
                resp = await client.post(url, headers=headers, json=payload)
                resp.raise_for_status()
                data = resp.json()
                answer = data["choices"][0]["message"]["content"]
                fallback_used = index > 0
                return answer, provider, model, fallback_used

        except httpx.HTTPStatusError as e:
            err_msg = f"{provider} ({model}): {e.response.status_code} - {e.response.text}"
            print(f"[Provider Failed] {err_msg}")
            errors.append(err_msg)
        except Exception as e:
            err_msg = f"{provider} ({model}): {str(e)}"
            print(f"[Provider Failed] {err_msg}")
            errors.append(err_msg)

    raise HTTPException(
        status_code=502,
        detail=f"Saare LLM providers fail ho gaye. Errors: {errors}",
    )