"""
F.R.I.D.A.Y. — Backend Server
Fully local: Ollama LLM + pyttsx3 TTS + psutil system stats
No API keys. No internet required.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
import io
import os

import friday_brain
import system_control

app = FastAPI(title="F.R.I.D.A.Y.", version="2.0.0", docs_url="/docs")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request Models ────────────────────────────────────────────────────────────

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    model: Optional[str] = "llama3.2"

class AppRequest(BaseModel):
    app_name: str

class PathRequest(BaseModel):
    path: str

class ShellRequest(BaseModel):
    command: str

class TTSRequest(BaseModel):
    text: str

# ── Status ────────────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    ollama_ok = await friday_brain.is_ollama_running()
    models = await friday_brain.get_available_models() if ollama_ok else []
    return {
        "system": "F.R.I.D.A.Y.",
        "version": "2.0.0",
        "ollama_running": ollama_ok,
        "available_models": models,
        "mode": "fully-local"
    }

@app.get("/status")
async def status():
    ollama_ok = await friday_brain.is_ollama_running()
    models = await friday_brain.get_available_models() if ollama_ok else []
    return {"ollama": ollama_ok, "models": models}

# ── Chat ──────────────────────────────────────────────────────────────────────

@app.post("/chat")
async def chat(req: ChatRequest):
    """Chat with Friday using local Ollama LLM."""
    messages = [{"role": m.role, "content": m.content} for m in req.messages]

    # Auto-detect if the message needs system context
    last_msg = req.messages[-1].content.lower() if req.messages else ""
    system_context = None

    if any(k in last_msg for k in ["system", "cpu", "ram", "memory", "disk", "process", "status"]):
        info = system_control.get_system_info()
        system_context = f"Live system data:\n{info}"

    reply = await friday_brain.chat(messages, model=req.model or "llama3.2", system_context=system_context)
    return {"reply": reply}

# ── Models ────────────────────────────────────────────────────────────────────

@app.get("/models")
async def list_models():
    """List all locally available Ollama models."""
    models = await friday_brain.get_available_models()
    return {"models": models}

# ── System ────────────────────────────────────────────────────────────────────

@app.get("/system/info")
def system_info():
    return system_control.get_system_info()

@app.post("/system/open")
def open_app(req: AppRequest):
    result = system_control.open_application(req.app_name)
    if result["status"] == "error":
        raise HTTPException(status_code=400, detail=result["message"])
    return result

@app.post("/system/files")
def list_files(req: PathRequest):
    return {"files": system_control.list_directory(req.path), "path": req.path}

@app.post("/system/read")
def read_file(req: PathRequest):
    return system_control.read_file(req.path)

@app.post("/system/shell")
def shell(req: ShellRequest):
    return system_control.run_shell_command(req.command)

# ── TTS (local pyttsx3) ───────────────────────────────────────────────────────

@app.post("/tts")
def tts(req: TTSRequest):
    """Convert text to speech locally using pyttsx3. No internet needed."""
    try:
        import pyttsx3
        import tempfile

        engine = pyttsx3.init()

        # Prefer a female voice
        voices = engine.getProperty("voices")
        for v in voices:
            vname = v.name.lower()
            if any(x in vname for x in ["female", "zira", "karen", "victoria", "samantha"]):
                engine.setProperty("voice", v.id)
                break

        engine.setProperty("rate", 170)
        engine.setProperty("volume", 1.0)

        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
            tmp = f.name

        engine.save_to_file(req.text, tmp)
        engine.runAndWait()

        with open(tmp, "rb") as f:
            audio = f.read()
        os.unlink(tmp)

        return StreamingResponse(io.BytesIO(audio), media_type="audio/wav")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS error: {e}")


if __name__ == "__main__":
    import uvicorn
    print("\n  ██████╗ ██████╗ ██╗██████╗  █████╗ ██╗   ██╗")
    print("  ██╔════╝██╔══██╗██║██╔══██╗██╔══██╗╚██╗ ██╔╝")
    print("  █████╗  ██████╔╝██║██║  ██║███████║ ╚████╔╝ ")
    print("  ██╔══╝  ██╔══██╗██║██║  ██║██╔══██║  ╚██╔╝  ")
    print("  ██║     ██║  ██║██║██████╔╝██║  ██║   ██║   ")
    print("  ╚═╝     ╚═╝  ╚═╝╚═╝╚═════╝ ╚═╝  ╚═╝   ╚═╝\n")
    print("  Fully Local AI Assistant | No API Key Required\n")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
