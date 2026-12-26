from typing import Tuple, List, Dict

COMPLEX_KEYWORDS = [
    "code", "python", "javascript", "sql", "debug", "error",
    "architecture", "system design", "algorithm", "compare",
    "explain in detail", "step by step", "optimize"
]


def select_route(prompt: str) -> Tuple[str, List[Dict[str, str]]]:
    prompt_lower = prompt.lower()
    is_complex = (
        len(prompt) > 150
        or any(keyword in prompt_lower for keyword in COMPLEX_KEYWORDS)
    )

    if is_complex:
        route_type = "complex"
        chain = [
            {"provider": "groq", "model": "openai/gpt-oss-120b"},
            {"provider": "gemini", "model": "gemini-2.5-flash"},
        ]
    else:
        route_type = "simple"
        chain = [
            {"provider": "groq", "model": "openai/gpt-oss-20b"},
            {"provider": "gemini", "model": "gemini-2.5-flash"},
        ]

    return route_type, chain