export default function HUDOverlay({ ollamaOk }) {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1, overflow: 'hidden' }}>

      {/* Corner brackets */}
      {[
        { style: { top: 14, left: 14 }, flip: '' },
        { style: { top: 14, right: 14 }, flip: 'scaleX(-1)' },
        { style: { bottom: 14, left: 14 }, flip: 'scaleY(-1)' },
        { style: { bottom: 14, right: 14 }, flip: 'scale(-1,-1)' },
      ].map(({ style, flip }, i) => (
        <svg key={i} style={{ position: 'absolute', ...style }} width="50" height="50" viewBox="0 0 50 50">
          <g transform={`${flip}`} style={{ transformOrigin: '25px 25px' }}>
            <path d="M0 35 L0 0 L35 0" fill="none" stroke="rgba(0,212,255,0.35)" strokeWidth="1.5"/>
            <path d="M0 40 L0 5 L5 0" fill="none" stroke="rgba(0,212,255,0.1)" strokeWidth="0.5"/>
            <circle cx="0" cy="0" r="2.5" fill="#00d4ff" opacity="0.5"/>
          </g>
        </svg>
      ))}

      {/* Top bar */}
      <svg style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)' }} width="480" height="46" viewBox="0 0 480 46">
        <path d="M0 0 Q240 72 480 0" fill="none" stroke="rgba(0,212,255,0.1)" strokeWidth="1"/>
        <text x="155" y="26" fill="rgba(0,212,255,0.22)" fontSize="9" fontFamily="'Share Tech Mono'" letterSpacing="4">F.R.I.D.A.Y. OPERATING SYSTEM</text>
      </svg>

      {/* Ollama status top-right */}
      <div style={{
        position: 'absolute', top: 16, right: 70,
        fontFamily: "'Share Tech Mono', monospace", fontSize: 8,
        color: ollamaOk ? 'rgba(0,255,136,0.45)' : 'rgba(255,80,80,0.45)',
        display: 'flex', alignItems: 'center', gap: 5
      }}>
        <span style={{
          width: 5, height: 5, borderRadius: '50%',
          background: ollamaOk ? '#00ff88' : '#ff5555',
          boxShadow: `0 0 5px ${ollamaOk ? '#00ff88' : '#ff5555'}`,
          display: 'inline-block'
        }}/>
        {ollamaOk ? 'OLLAMA ONLINE' : 'OLLAMA OFFLINE'}
      </div>

      {/* Radar — top right */}
      <svg style={{ position: 'absolute', top: '6%', right: '0.5%', opacity: 0.1 }} width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r="75" fill="none" stroke="#00d4ff" strokeWidth="0.5" strokeDasharray="3 7"/>
        <circle cx="80" cy="80" r="52" fill="none" stroke="#00d4ff" strokeWidth="0.3"/>
        <circle cx="80" cy="80" r="28" fill="none" stroke="#00d4ff" strokeWidth="0.3"/>
        <g style={{ transformOrigin: '80px 80px', animation: 'fri-spin 7s linear infinite' }}>
          <line x1="80" y1="80" x2="80" y2="5" stroke="#00d4ff" strokeWidth="1"/>
          <path d="M80 5 A75 75 0 0 1 155 80" fill="rgba(0,212,255,0.06)"/>
        </g>
        <g style={{ transformOrigin: '80px 80px', animation: 'fri-spin-r 11s linear infinite' }}>
          <circle cx="80" cy="18" r="2" fill="#00d4ff"/>
          <circle cx="142" cy="80" r="1.5" fill="#ff6b35" opacity="0.7"/>
          <circle cx="55" cy="130" r="1" fill="#00ff88" opacity="0.6"/>
        </g>
      </svg>

      {/* Left tick marks */}
      <svg style={{ position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)' }} width="12" height="200" viewBox="0 0 12 200">
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1={i % 5 === 0 ? 0 : 5} y1={i * 10} x2="12" y2={i * 10} stroke="rgba(0,212,255,0.18)" strokeWidth="0.5"/>
        ))}
      </svg>

      {/* Right tick marks */}
      <svg style={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)' }} width="12" height="200" viewBox="0 0 12 200">
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1="0" y1={i * 10} x2={i % 5 === 0 ? 12 : 7} y2={i * 10} stroke="rgba(0,212,255,0.18)" strokeWidth="0.5"/>
        ))}
      </svg>

      {/* Hex data stream — bottom left */}
      <div style={{
        position: 'absolute', bottom: '10%', left: '1%',
        fontFamily: "'Share Tech Mono', monospace", fontSize: 7,
        color: 'rgba(0,212,255,0.08)', lineHeight: '1.7',
        width: '68px', overflow: 'hidden', height: '100px',
        pointerEvents: 'none', userSelect: 'none'
      }}>
        {Array.from({ length: 14 }, (_, i) => (
          <div key={i}>{(Math.sin(i * 7.3) * 0xFFFFFF >>> 0).toString(16).padStart(6,'0').toUpperCase()}</div>
        ))}
      </div>

      {/* Bottom arc */}
      <svg style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)' }} width="400" height="30" viewBox="0 0 400 30">
        <path d="M0 30 Q200 -30 400 30" fill="none" stroke="rgba(0,212,255,0.07)" strokeWidth="1"/>
      </svg>
    </div>
  )
}
