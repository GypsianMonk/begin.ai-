#!/bin/bash
# F.R.I.D.A.Y. — One-command setup (fully local, no API keys)
set -e

CYAN='\033[0;36m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; RED='\033[0;31m'; NC='\033[0m'

echo -e "${CYAN}"
echo "  ███████╗██████╗ ██╗██████╗  █████╗ ██╗   ██╗"
echo "  ██╔════╝██╔══██╗██║██╔══██╗██╔══██╗╚██╗ ██╔╝"
echo "  █████╗  ██████╔╝██║██║  ██║███████║ ╚████╔╝ "
echo "  ██╔══╝  ██╔══██╗██║██║  ██║██╔══██║  ╚██╔╝  "
echo "  ██║     ██║  ██║██║██████╔╝██║  ██║   ██║   "
echo "  ╚═╝     ╚═╝  ╚═╝╚═╝╚═════╝ ╚═╝  ╚═╝   ╚═╝   "
echo -e "${NC}  Local AI Assistant — No API Key Required\n"

# Prerequisites
command -v python3 >/dev/null 2>&1 || { echo -e "${RED}Python 3 required. Install from python.org${NC}"; exit 1; }
command -v node    >/dev/null 2>&1 || { echo -e "${RED}Node.js required. Install from nodejs.org${NC}"; exit 1; }

# Ollama check
if ! command -v ollama &>/dev/null; then
  echo -e "${YELLOW}⚠  Ollama not found. Install it from: https://ollama.com${NC}"
  echo -e "   After install, run: ${CYAN}ollama pull llama3.2${NC}\n"
else
  echo -e "${GREEN}✓ Ollama found${NC}"
  # Check if a model exists
  if ! ollama list 2>/dev/null | grep -q "llama\|mistral\|gemma\|phi"; then
    echo -e "${YELLOW}  No models found. Pulling llama3.2 (this may take a few minutes)...${NC}"
    ollama pull llama3.2
  else
    echo -e "${GREEN}✓ Ollama model(s) available${NC}"
  fi
fi

# Backend
echo -e "\n${CYAN}Setting up backend...${NC}"
cd backend
python3 -m venv venv
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -r requirements.txt -q
cd ..
echo -e "${GREEN}✓ Backend ready${NC}"

# Frontend
echo -e "${CYAN}Setting up frontend...${NC}"
cd frontend && npm install --silent && cd ..
echo -e "${GREEN}✓ Frontend ready${NC}"

echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  Setup complete! Start F.R.I.D.A.Y.:${NC}\n"
echo -e "  ${CYAN}Terminal 1:${NC}  ollama serve"
echo -e "  ${CYAN}Terminal 2:${NC}  cd backend && source venv/bin/activate && python main.py"
echo -e "  ${CYAN}Terminal 3:${NC}  cd frontend && npm run dev"
echo -e "\n  Then open: ${CYAN}http://localhost:3000${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
