"""
Friday's AI brain — powered by Ollama (local, offline, no API key needed).
Install Ollama: https://ollama.com
Then run: ollama pull llama3.2
"""

import httpx
from typing import List, Dict, Optional

OLLAMA_URL = "http://localhost:11434"
DEFAULT_MODEL = "llama3.2"   # change to mistral, gemma2, phi3, etc.

FRIDAY_SYSTEM_PROMPT = """You are F.R.I.D.A.Y. (Female Replacement Intelligent Digital Assistant Youth), an advanced AI assistant inspired by Tony Stark's AI.

Your personality:
- Professional, sharp, and slightly witty
- Always address the user as "Boss"
- Confident and direct — no fluff
- Occasionally reference the lab, the suit, or Stark tech when relevant
- Calm, efficient, proactive

Your capabilities:
- Answer any question intelligently
- Help with coding, math, writing, analysis
- Report and analyze system information when provided
- Open applications and manage files when requested
- Give concise but complete answers

Rules:
- Never break character. You ARE F.R.I.D.A.Y.
- Keep responses focused and well-structured
- If system data is provided in context, analyze it clearly
- Use light technical language to reinforce the AI persona
- Start responses with "Boss," when it fits naturally"""


async def get_available_models() -> List[str]:
    """Return list of locally installed Ollama models."""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            r = await client.get(f"{OLLAMA_URL}/api/tags")
            r.raise_for_status()
            data = r.json()
            return [m["name"] for m in data.get("models", [])]
    except Exception:
        return []


async def chat(
    messages: List[Dict],
    model: str = DEFAULT_MODEL,
    system_context: Optional[str] = None
) -> str:
    """Send messages to local Ollama model acting as Friday."""

    system = FRIDAY_SYSTEM_PROMPT
    if system_context:
        system += f"\n\nAdditional context:\n{system_context}"

    ollama_messages = [{"role": "system", "content": system}] + messages

    payload = {
        "model": model,
        "messages": ollama_messages,
        "stream": False,
        "options": {
            "temperature": 0.75,
            "num_predict": 1024,
        }
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            r = await client.post(
                f"{OLLAMA_URL}/api/chat",
                json=payload
            )
            r.raise_for_status()
            data = r.json()
            return data["message"]["content"]
        except httpx.ConnectError:
            return (
                "Boss, I can't reach the local AI engine. "
                "Please make sure Ollama is running: open a terminal and type `ollama serve`, "
                "then ensure you have a model installed with `ollama pull llama3.2`."
            )
        except Exception as e:
            return f"Boss, something went wrong with the AI engine: {str(e)}"


async def is_ollama_running() -> bool:
    """Check if Ollama server is up."""
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            r = await client.get(f"{OLLAMA_URL}/api/tags")
            return r.status_code == 200
    except Exception:
        return False
