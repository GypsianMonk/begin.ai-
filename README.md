# F.R.I.D.A.Y.
### Female Replacement Intelligent Digital Assistant Youth

> *Tony Stark's AI — rebuilt to run entirely on your machine. No API key. No internet. No cost.*

---

## How It Works

Friday runs **100% locally** using:

| Component | Technology | Purpose |
|---|---|---|
| 🧠 AI Brain | [Ollama](https://ollama.com) (local LLM) | Runs llama3.2, mistral, gemma2 or any model you install |
| 🖥️ System | psutil + subprocess | Open apps, read files, live system stats |
| 🔊 Voice Out | Browser Speech Synthesis API | TTS, no server needed |
| 🎤 Voice In | Browser Speech Recognition API | STT, works in Chrome/Edge |
| ⚙️ Backend | Python + FastAPI | Local REST API on port 8000 |
| 🎨 Frontend | React + Vite | Iron Man HUD interface on port 3000 |

**Nothing leaves your machine.**

---

## Requirements

- **Python 3.10+** — [python.org](https://python.org)
- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **Ollama** — [ollama.com](https://ollama.com) *(free, runs AI models locally)*

---

## Quick Start

```bash
# 1. Clone
git clone https://github.com/GypsianMonk/begin.ai-
cd begin.ai-

# 2. Setup everything
chmod +x setup.sh && ./setup.sh

# 3. Start Ollama (Terminal 1)
ollama serve

# 4. Start backend (Terminal 2)
cd backend
source venv/bin/activate      # Windows: venv\Scripts\activate
python main.py

# 5. Start frontend (Terminal 3)
cd frontend
npm run dev
```

Open **http://localhost:3000** — Friday is online.

---

## Install a Model

```bash
ollama pull llama3.2      # recommended (fast, smart)
ollama pull mistral       # great alternative
ollama pull gemma2        # Google's model
ollama pull phi3          # Microsoft's lightweight model
ollama list               # see what you have
```

Friday auto-detects all installed models and lets you switch between them from the UI.

---

## What Friday Can Do

| Say this | What happens |
|---|---|
| *"System status report"* | CPU, RAM, Disk, Network, top processes |
| *"Open Chrome"* | Opens the app locally |
| *"List files in my downloads"* | Shows directory contents |
| *"What processes are using the most CPU?"* | Analyzes live system data |
| *"Help me write a Python script"* | Full coding assistance |
| *Anything else* | General AI conversation |

---

## Project Structure

```
begin.ai-/
├── backend/
│   ├── main.py            # FastAPI server
│   ├── friday_brain.py    # Ollama integration + Friday persona
│   ├── system_control.py  # OS control (apps, files, stats)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx                      # Iron Man HUD chat UI
│   │   ├── components/
│   │   │   ├── HUDOverlay.jsx           # Decorative SVG HUD
│   │   │   └── SystemStats.jsx          # Live system monitor
│   │   ├── hooks/
│   │   │   └── useSpeech.js             # Voice I/O hook
│   │   └── index.css                    # Dark sci-fi theme
│   └── package.json
├── setup.sh
└── README.md
```

---

## Switching Models

In the Friday UI sidebar, use the **model dropdown** to switch between any model you have installed via Ollama. No restart needed.

Or change the default in `backend/friday_brain.py`:
```python
DEFAULT_MODEL = "mistral"   # or llama3.2, gemma2, phi3, etc.
```

---

*"I'm always here, Boss. And I don't need Wi-Fi."* — F.R.I.D.A.Y.
