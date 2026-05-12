import { useState, useEffect } from 'react'

const API = 'http://localhost:8000'

const Bar = ({ val, color = '#00d4ff' }) => (
  <div style={{ width: '100%', height: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 1, overflow: 'hidden', marginTop: 3 }}>
    <div style={{ width: `${Math.min(val, 100)}%`, height: '100%', background: color, boxShadow: `0 0 5px ${color}`, borderRadius: 1, transition: 'width 0.6s ease' }}/>
  </div>
)

function Row({ label, val, unit, bar, color }) {
  const c = color || '#00d4ff'
  return (
    <div style={{ marginBottom: 9 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'rgba(120,180,220,0.55)', marginBottom: 2 }}>
        <span>{label}</span>
        <span style={{ color: c }}>{val}<span style={{ color: 'rgba(120,180,220,0.35)', marginLeft: 2 }}>{unit}</span></span>
      </div>
      {bar !== undefined && <Bar val={bar} color={c}/>}
    </div>
  )
}

export default function SystemStats() {
  const [s, setS] = useState(null)
  const [err, setErr] = useState(false)

  useEffect(() => {
    const fetch_s = async () => {
      try {
        const r = await fetch(`${API}/system/info`)
        if (!r.ok) throw new Error()
        setS(await r.json()); setErr(false)
      } catch { setErr(true) }
    }
    fetch_s()
    const id = setInterval(fetch_s, 3000)
    return () => clearInterval(id)
  }, [])

  return (
    <div style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.18)', borderRadius: 4, padding: 12, backdropFilter: 'blur(10px)', position: 'relative', overflow: 'hidden' }}>
      {/* corner accent */}
      <div style={{ position: 'absolute', top: 0, right: 0, width: 14, height: 14, borderTop: '1px solid rgba(0,212,255,0.35)', borderRight: '1px solid rgba(0,212,255,0.35)' }}/>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
        <span style={{ width: 5, height: 5, borderRadius: '50%', background: err ? '#ff5555' : '#00ff88', boxShadow: `0 0 5px ${err ? '#ff5555' : '#00ff88'}` }}/>
        <span style={{ fontFamily: 'var(--ff-disp)', fontSize: 7, letterSpacing: '0.15em', color: '#00d4ff' }}>SYS MONITOR</span>
      </div>

      {err ? (
        <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: '#ff5555' }}>
          BACKEND OFFLINE<br/>
          <span style={{ color: 'rgba(120,180,220,0.4)' }}>Start server to connect</span>
        </div>
      ) : !s ? (
        <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 9, color: 'rgba(120,180,220,0.4)' }}>LOADING...</div>
      ) : (
        <>
          <Row label="CPU" val={s.cpu_percent} unit="%" bar={s.cpu_percent}
            color={s.cpu_percent > 80 ? '#ff5555' : s.cpu_percent > 60 ? '#ff6b35' : '#00d4ff'}/>
          <Row label="RAM" val={s.memory_percent} unit="%" bar={s.memory_percent}
            color={s.memory_percent > 85 ? '#ff5555' : '#00ff88'}/>
          <Row label="DISK" val={s.disk_percent} unit="%" bar={s.disk_percent}
            color={s.disk_percent > 90 ? '#ff6b35' : 'rgba(100,160,210,0.6)'}/>
          <Row label="NET ↑" val={s.net_sent_mb} unit="MB"/>
          <Row label="NET ↓" val={s.net_recv_mb} unit="MB"/>

          {s.battery && (
            <Row label="BATT" val={s.battery.percent} unit="%" bar={s.battery.percent}
              color={s.battery.percent < 20 ? '#ff5555' : s.battery.plugged ? '#00ff88' : '#ff9944'}/>
          )}

          <div style={{ borderTop: '1px solid rgba(0,212,255,0.1)', paddingTop: 8, marginTop: 6 }}>
            <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 7, color: 'rgba(0,212,255,0.4)', marginBottom: 5, letterSpacing: '0.1em' }}>TOP PROCESSES</div>
            {s.top_processes?.slice(0,5).map(p => (
              <div key={p.pid} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--ff-mono)', fontSize: 8, color: 'rgba(120,180,220,0.5)', marginBottom: 3, gap: 6 }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 95 }}>{p.name}</span>
                <span style={{ color: '#00d4ff', flexShrink: 0 }}>{p.cpu}%</span>
              </div>
            ))}
          </div>

          <div style={{ fontFamily: 'var(--ff-mono)', fontSize: 7, color: 'rgba(120,180,220,0.3)', marginTop: 7 }}>
            {s.platform} · {s.cpu_cores_logical}C · {s.memory_total_gb}GB
          </div>
        </>
      )}
    </div>
  )
}
