import { useState, useRef, useEffect, useCallback } from 'react'
import HUDOverlay from './components/HUDOverlay.jsx'
import SystemStats from './components/SystemStats.jsx'
import { useSpeech } from './hooks/useSpeech.js'

const API = 'http://localhost:8000'

const QUICK_COMMANDS = [
  { label: 'System Status',   text: 'Give me a full system status report right now.' },
  { label: 'Running Procs',   text: 'What are the top running processes on this machine?' },
  { label: 'Open Calculator', text: 'Open the calculator app.', action: 'open', app: 'calculator' },
  { label: 'List Files',      text: 'List files in my home directory.', action: 'files', path: '~' },
  { label: 'Disk Usage',      text: 'How much disk space is used and available?' },
  { label: 'Who am I?',       text: 'Tell me about this machine — hostname, OS, specs.' },
]

/* ── Avatar ──────────────────────────────────────────────────────────────── */
function Avatar({ speaking, ollamaOk }) {
  return (
    <div style={{ position: 'relative', width: 42, height: 42, flexShrink: 0 }}>
      <div style={{
        width: 42, height: 42, borderRadius: '50%',
        background: 'radial-gradient(circle at 35% 35%, rgba(0,212,255,0.35), rgba(0,20,50,0.9))',
        border: `1.5px solid ${ollamaOk ? 'rgba(0,212,255,0.8)' : 'rgba(255,100,100,0.6)'}`,
        boxShadow: speaking ? '0 0 18px rgba(0,212,255,0.7)' : '0 0 6px rgba(0,212,255,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'box-shadow 0.3s, border-color 0.3s'
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="1.5">
          <ellipse cx="12" cy="10" rx="4.5" ry="5"/>
          <path d="M5.5 20.5c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6"/>
          <circle cx="12" cy="10" r="1.8" fill="rgba(0,212,255,0.6)" stroke="none"/>
        </svg>
      </div>
      {speaking && (
        <div style={{
          position: 'absolute', inset: -5, borderRadius: '50%',
          border: '1px solid rgba(0,212,255,0.5)',
          animation: 'fri-pulse 1.2s ease-out infinite'
        }}/>
      )}
    </div>
  )
}

/* ── Message bubble ──────────────────────────────────────────────────────── */
function Bubble({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{
      display: 'flex', gap: 8,
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      animation: 'fri-fadein 0.22s ease',
      marginBottom: 14
    }}>
      {!isUser && <div style={{ width: 4, flexShrink: 0, borderRadius: 2, background: 'linear-gradient(to bottom, #00d4ff, transparent)', opacity: 0.45, alignSelf: 'stretch' }}/>}
      <div style={{
        maxWidth: '80%',
        background: isUser ? 'rgba(255,107,53,0.07)' : 'rgba(0,212,255,0.05)',
        border: `1px solid ${isUser ? 'rgba(255,107,53,0.22)' : 'rgba(0,212,255,0.16)'}`,
        borderRadius: isUser ? '12px 4px 12px 12px' : '4px 12px 12px 12px',
        padding: '9px 13px'
      }}>
        {!isUser && (
          <div style={{ fontFamily: 'var(--ff-disp)', fontSize: 8, letterSpacing: '0.15em', color: 'rgba(0,212,255,0.75)', marginBottom: 5 }}>
            F.R.I.D.A.Y.
          </div>
        )}
        <div style={{ fontFamily: 'var(--ff-body)', fontSize: 13, lineHeight: 1.65, color: isUser ? 'rgba(255,200,160,0.9)' : 'rgba(220,238,255,0.92)', whiteSpace: 'pre-wrap' }}>
          {msg.content}
        </div>
      </div>
      {isUser && <div style={{ width: 4, flexShrink: 0, borderRadius: 2, background: 'linear-gradient(to bottom, #ff6b35, transparent)', opacity: 0.45, alignSelf: 'stretch' }}/>}
    </div>
  )
}

function Typing() {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
      <div style={{ width: 4, borderRadius: 2, background: 'linear-gradient(to bottom,#00d4ff,transparent)', opacity: 0.45, alignSelf: 'stretch', minHeight: 36 }}/>
      <div style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.16)', borderRadius: '4px 12px 12px 12px', padding: '10px 14px', display: 'flex', gap: 5, alignItems: 'center' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: '#00d4ff', opacity: 0.6, animation: `fri-blink 1.2s ${i*0.2}s infinite` }}/>
        ))}
        <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'rgba(100,160,200,0.5)', marginLeft: 6 }}>PROCESSING...</span>
      </div>
    </div>
  )
}

/* ── Toggle switch ───────────────────────────────────────────────────────── */
function Toggle({ on, onChange, label }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <span style={{ fontFamily: 'var(--ff-mono)', fontSize: 10, color: 'rgba(120,180,220,0.55)' }}>{label}</span>
      <div onClick={() => onChange(!on)} style={{
        width: 30, height: 15, borderRadius: 8, cursor: 'pointer', position: 'relative',
        background: on ? '#00d4ff' : 'rgba(255,255,255,0.09)',
        boxShadow: on ? '0 0 7px rgba(0,212,255,0.5)' : 'none',
        transition: 'all 0.2s'
      }}>
        <div style={{ position: 'absolute', top: 2.5, left: on ? 17 : 2.5, width: 10, height: 10, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }}/>
      </div>
    </div>
  )
}

/* ── Main App ────────────────────────────────────────────────────────────── */
export default function App() {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Good day, Boss. F.R.I.D.A.Y. is online — running fully local, no internet required. All systems standing by.\n\nWhat can I do for you?"
  }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(false)
  const [ollamaOk, setOllamaOk] = useState(false)
  const [models, setModels] = useState([])
  const [selectedModel, setSelectedModel] = useState('llama3.2')
  const endRef = useRef(null)
  const inputRef = useRef(null)
  const { isListening, isSpeaking, startListening, stopListening, speak, stopSpeaking } = useSpeech()

  // Check Ollama status
  useEffect(() => {
    const check = async () => {
      try {
        const r = await fetch(`${API}/status`)
        if (r.ok) {
          const d = await r.json()
          setOllamaOk(d.ollama)
          if (d.models?.length) {
            setModels(d.models)
            if (!d.models.includes(selectedModel) && d.models[0]) {
              setSelectedModel(d.models[0])
            }
          }
        }
      } catch { setOllamaOk(false) }
    }
    check()
    const id = setInterval(check, 8000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, loading])

  const send = useCallback(async (text, opts = {}) => {
    if (!text.trim() || loading) return
    const userMsg = { role: 'user', content: text }
    const history = [...messages, userMsg]
    setMessages(history)
    setInput('')
    setLoading(true)

    try {
      // Handle open-app shortcut
      if (opts.action === 'open') {
        await fetch(`${API}/system/open`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ app_name: opts.app })
        })
      }
      // Handle file listing shortcut
      if (opts.action === 'files') {
        const r = await fetch(`${API}/system/files`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ path: opts.path || '~' })
        })
        const d = await r.json()
        const fileList = d.files?.slice(0, 20).map(f => `${f.type === 'directory' ? '📁' : '📄'} ${f.name}  (${f.size_kb}KB)`).join('\n') || 'No files found.'
        const reply = `Boss, here are the files in ${opts.path || '~'}:\n\n${fileList}`
        setMessages([...history, { role: 'assistant', content: reply }])
        if (autoSpeak) speak(reply)
        return
      }

      const r = await fetch(`${API}/chat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.map(m => ({ role: m.role, content: m.content })),
          model: selectedModel
        })
      })
      const d = await r.json()
      const reply = d.reply || 'No response.'
      setMessages([...history, { role: 'assistant', content: reply }])
      if (autoSpeak) speak(reply)
    } catch {
      setMessages([...history, { role: 'assistant', content: "Boss, I'm having trouble reaching the backend. Make sure the server is running on port 8000." }])
    } finally {
      setLoading(false)
    }
  }, [messages, loading, selectedModel, autoSpeak, speak])

  const handleVoice = () => {
    if (isListening) { stopListening(); return }
    startListening(t => send(t), e => console.warn(e))
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2, display: 'flex', gap: 12, padding: '48px 18px 18px', overflow: 'hidden' }}>
      <HUDOverlay ollamaOk={ollamaOk} />

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <div style={{ width: 210, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 10, zIndex: 3, overflowY: 'auto' }}>

        {/* Logo */}
        <div style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.18)', borderRadius: 4, padding: 13, textAlign: 'center', backdropFilter: 'blur(10px)' }}>
          <div style={{ fontFamily: 'var(--ff-disp)', fontSize: 14, fontWeight: 900, color: '#00d4ff', letterSpacing: '0.05em', textShadow: '0 0 16px rgba(0,212,255,0.6)' }}>F.R.I.D.A.Y.</div>
          <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 8, color: 'rgba(100,180,220,0.4)', marginTop: 4 }}>LOCAL AI · NO API KEY</div>
        </div>

        {/* Ollama status + model picker */}
        <div style={{ background: 'rgba(0,212,255,0.04)', border: `1px solid ${ollamaOk ? 'rgba(0,212,255,0.18)' : 'rgba(255,80,80,0.25)'}`, borderRadius: 4, padding: 12, backdropFilter: 'blur(10px)' }}>
          <div style={{ fontFamily: 'var(--ff-disp)', fontSize: 7, letterSpacing: '0.15em', color: ollamaOk ? '#00d4ff' : '#ff5555', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: ollamaOk ? '#00ff88' : '#ff5555', boxShadow: `0 0 5px ${ollamaOk ? '#00ff88' : '#ff5555'}` }}/>
            {ollamaOk ? 'OLLAMA RUNNING' : 'OLLAMA OFFLINE'}
          </div>
          {!ollamaOk && (
            <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'rgba(255,160,160,0.7)', lineHeight: 1.5 }}>
              Run: <code style={{ color: '#ff9944' }}>ollama serve</code><br/>
              Then: <code style={{ color: '#ff9944' }}>ollama pull llama3.2</code>
            </div>
          )}
          {ollamaOk && models.length > 0 && (
            <>
              <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 8, color: 'rgba(120,180,220,0.5)', marginBottom: 5 }}>ACTIVE MODEL</div>
              <select value={selectedModel} onChange={e => setSelectedModel(e.target.value)} style={{
                width: '100%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(0,212,255,0.2)',
                borderRadius: 3, color: '#00d4ff', fontFamily: 'var(--ff-mono)', fontSize: 10,
                padding: '5px 6px', cursor: 'pointer', outline: 'none'
              }}>
                {models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </>
          )}
          {ollamaOk && models.length === 0 && (
            <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'rgba(255,200,100,0.7)' }}>
              No models found.<br/>Run: <code style={{ color: '#ff9944' }}>ollama pull llama3.2</code>
            </div>
          )}
        </div>

        {/* System stats */}
        <SystemStats />

        {/* Quick commands */}
        <div style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.18)', borderRadius: 4, padding: 12, backdropFilter: 'blur(10px)' }}>
          <div style={{ fontFamily: 'var(--ff-disp)', fontSize: 7, letterSpacing: '0.15em', color: '#00d4ff', marginBottom: 9 }}>QUICK ACCESS</div>
          {QUICK_COMMANDS.map((c, i) => (
            <button key={i} onClick={() => send(c.text, c)} disabled={loading}
              style={{ display: 'block', width: '100%', textAlign: 'left', background: 'transparent', border: '1px solid rgba(0,212,255,0.13)', borderRadius: 3, padding: '6px 9px', marginBottom: 5, cursor: 'pointer', fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'rgba(120,180,220,0.55)', transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.5)'; e.currentTarget.style.color = '#00d4ff'; e.currentTarget.style.background = 'rgba(0,212,255,0.06)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(0,212,255,0.13)'; e.currentTarget.style.color = 'rgba(120,180,220,0.55)'; e.currentTarget.style.background = 'transparent' }}
            >▸ {c.label}</button>
          ))}
        </div>

        {/* Settings */}
        <div style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.18)', borderRadius: 4, padding: 12, backdropFilter: 'blur(10px)' }}>
          <div style={{ fontFamily: 'var(--ff-disp)', fontSize: 7, letterSpacing: '0.15em', color: '#00d4ff', marginBottom: 9 }}>SETTINGS</div>
          <Toggle label="Auto-Speak" on={autoSpeak} onChange={setAutoSpeak} />
        </div>
      </div>

      {/* ── Chat ──────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'rgba(0,212,255,0.03)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 4, backdropFilter: 'blur(10px)', overflow: 'hidden', zIndex: 3 }}>

        {/* Header */}
        <div style={{ padding: '10px 18px', borderBottom: '1px solid rgba(0,212,255,0.12)', display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(0,212,255,0.03)', flexShrink: 0 }}>
          <Avatar speaking={isSpeaking} ollamaOk={ollamaOk} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--ff-disp)', fontSize: 11, color: '#00d4ff', letterSpacing: '0.1em' }}>FRIDAY</div>
            <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: ollamaOk ? '#00ff88' : '#ff5555', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: ollamaOk ? '#00ff88' : '#ff5555', display: 'inline-block', boxShadow: `0 0 4px ${ollamaOk ? '#00ff88' : '#ff5555'}` }}/>
              {ollamaOk ? `ONLINE · ${selectedModel}` : 'WAITING FOR OLLAMA'}
            </div>
          </div>
          {isSpeaking && (
            <button onClick={stopSpeaking} style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, background: 'transparent', border: '1px solid rgba(255,107,53,0.3)', color: '#ff6b35', borderRadius: 3, padding: '4px 10px', cursor: 'pointer' }}>
              ■ STOP
            </button>
          )}
          <button onClick={() => setMessages([{ role: 'assistant', content: 'Session cleared. Ready for new commands, Boss.' }])}
            style={{ fontFamily: 'var(--ff-mono)', fontSize: 8, background: 'transparent', border: '1px solid rgba(0,212,255,0.2)', color: 'rgba(100,160,200,0.5)', borderRadius: 3, padding: '4px 10px', cursor: 'pointer' }}>
            CLEAR
          </button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px' }}>
          {messages.map((m, i) => <Bubble key={i} msg={m} />)}
          {loading && <Typing />}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '10px 16px', borderTop: '1px solid rgba(0,212,255,0.12)', display: 'flex', gap: 8, alignItems: 'center', background: 'rgba(0,0,0,0.2)', flexShrink: 0 }}>
          <button onClick={handleVoice} style={{
            width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
            background: isListening ? 'rgba(255,51,102,0.18)' : 'rgba(0,212,255,0.07)',
            border: `1.5px solid ${isListening ? 'rgba(255,51,102,0.6)' : 'rgba(0,212,255,0.25)'}`,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s'
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={isListening ? '#ff3366' : '#00d4ff'} strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/>
            </svg>
          </button>
          <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(input)}
            placeholder={isListening ? 'Listening...' : 'Speak your command, Boss...'}
            disabled={loading || isListening}
            style={{ flex: 1, background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 4, padding: '9px 13px', color: '#e0f0ff', fontFamily: 'var(--ff-body)', fontSize: 13, outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.6)'}
            onBlur={e => e.target.style.borderColor = 'rgba(0,212,255,0.2)'}
          />
          <button onClick={() => send(input)} disabled={loading || !input.trim()}
            style={{ padding: '9px 18px', borderRadius: 4, background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.25)', color: '#00d4ff', fontFamily: 'var(--ff-disp)', fontSize: 8, letterSpacing: '0.1em', cursor: 'pointer' }}>
            SEND
          </button>
        </div>
      </div>
    </div>
  )
}
