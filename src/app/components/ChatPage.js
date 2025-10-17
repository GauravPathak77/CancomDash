'use client'
import { useState, useRef, useEffect } from 'react'

export default function ChatPage({ username }) {
  // const [username, setUsername] = useState(username)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  async function send() {
    if (!message.trim()) return
    const userMsg = { role: 'user', text: message }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, message, history: messages })
      })
      const data = await res.json()
      console.log("??? Chat response data:", data);
      const raw = data?.reply ?? "";

    const cleaned = raw
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "");

    let obj;
    try {
      obj = JSON.parse(cleaned);
    } catch {
      const m = cleaned.match(/{[\s\S]*}/);
      obj = m ? JSON.parse(m[0]) : {};
    }

    let assistantText = typeof obj.reply === "string" ? obj.reply : "";
    const idsText   = Array.isArray(obj.ids) ? obj.ids.join(", ") : "";
    assistantText += idsText ? ` with reference to ids [${idsText}]` : "";

      // const assistantText = data.reply || data.message || 'No response'
      const assistantMsg = { role: 'assistant', text: assistantText, meta: data.rows ? { rows: data.rows } : undefined }
      setMessages(prev => [...prev, assistantMsg])
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', text: 'Error contacting server' }])
    } finally {
      setLoading(false)
      setMessage('')
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '720px', borderRadius: 12, boxShadow: '0 8px 20px rgba(0,0,0,0.08)', overflow: 'hidden', background: '#f7f9fc' }}>
        <div style={{ padding: '16px 20px', background: '#1f2937', color: '#fff' }}>
          <h3 style={{ margin: 0, color: '#c3d5fa' }}>Redcone Chat</h3>
          <div style={{ fontSize: 13, opacity: 0.9 }}>Ask about your DataHistory or have a normal chat</div>
        </div>

        {/* <div style={{ padding: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 12, color: '#333' }}>Username</label>
            <input value={username} onChange={e => setUsername(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #e6e9ef' }} />
          </div>
        </div> */}

        <div ref={scrollRef} style={{ height: 420, overflowY: 'auto', padding: 20, background: '#fff' }}>
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', color: '#6b7280' }}>Start a conversation — try asking "Show my last 5 analyses"</div>
          )}

          {messages.map((m, idx) => (
            <div key={idx} style={{ display: 'flex', marginBottom: 12, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{ maxWidth: '78%', padding: '10px 14px', borderRadius: 12, background: m.role === 'user' ? 'linear-gradient(90deg,#06b6d4,#3b82f2)' : '#f3f4f6', color: m.role === 'user' ? '#fff' : '#111' }}>
                <div style={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>{m.text}</div>
                {m.meta && m.meta.rows && m.meta.rows.length > 0 && (
                  <div style={{ marginTop: 8, fontSize: 12, color: '#374151' }}>
                    <strong>Rows:</strong>
                    <pre style={{ maxHeight: 120, overflow: 'auto', background: '#fff', padding: 8, borderRadius: 8, border: '1px solid #e6e9ef' }}>{JSON.stringify(m.meta.rows, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'center', background: '#f7f9fc' }}>
          <textarea value={message} onChange={e => setMessage(e.target.value)} rows={2} style={{ flex: 1, padding: 10, borderRadius: 10, border: '1px solid #e6e9ef' }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => { setMessage(''); }} style={{ padding: '8px 12px', borderRadius: 8, border: 'none', background: '#efefef' }}>Clear</button>
            <button onClick={send} disabled={loading} style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: 'linear-gradient(90deg,#4f46e5,#06b6d4)', color: '#fff' }}>{loading ? 'Sending...' : 'Send'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
