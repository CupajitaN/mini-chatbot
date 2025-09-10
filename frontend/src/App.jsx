import React, { useEffect, useRef, useState } from 'react';
import Admin from './Admin.jsx';

const ChatBubble = ({ from, text, onClickSuggestion }) => {
  const lines = String(text).split('\n');
  return (
    <div className={`flex ${from === 'user' ? 'justify-end' : 'justify-start'} my-2`}>
      <div className={`max-w-[80%] rounded-2xl px-4 py-2 shadow ${from === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-slate-800'}`}>
        {lines.map((line, i) => {
          if (line.trim().startsWith('• ')) {
            const suggestion = line.replace(/^•\s*/, '');
            return (
              <div key={i}>
                <button className="underline text-blue-600" onClick={() => onClickSuggestion?.(suggestion)}>{line}</button>
              </div>
            );
          }
          return <div key={i}>{line}</div>;
        })}
      </div>
    </div>
  );
};

function Chat() {
  const [messages, setMessages] = useState([
    { from: 'bot', text: '¡Hola! Soy MiniBot. Pregúntame algo.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [latency, setLatency] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (overrideText) => {
    const msg = (overrideText ?? input).trim();
    if (!msg || loading) return;
    setMessages(m => [...m, { from: 'user', text: msg }]);
    setInput('');
    setLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
      });
      const data = await res.json();
      const t1 = performance.now();
      setLatency(Math.round(t1 - t0));
      if (data.understood) {
        setMessages(m => [...m, { from: 'bot', text: data.answer }]);
      } else {
        const suggestions = (data.suggestions || []).map(s => `• ${s.pregunta}`).join('\n');
        const text = `No te entendí. ¿Quisiste decir...\n${suggestions}`;
        setMessages(m => [...m, { from: 'bot', text }]);
      }
    } catch (e) {
      setMessages(m => [...m, { from: 'bot', text: 'Ups, hubo un error procesando tu consulta.' }]);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="grid lg:grid-cols-[1fr_360px] gap-6">
      <main className="bg-white rounded-2xl shadow p-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-slate-700">Chat</h2>
          <span className="text-xs text-slate-500">{latency != null ? `latencia: ${latency} ms` : ''}</span>
        </div>
        <div className="h-[60vh] overflow-y-auto pr-2">
          {messages.map((m, idx) => <ChatBubble key={idx} from={m.from} text={m.text} onClickSuggestion={(s)=>send(s)} />)}
          <div ref={scrollRef} />
        </div>
        <div className="mt-4 flex gap-2">
          <textarea
            className="flex-1 border rounded-xl p-3 focus:outline-none focus:ring"
            rows={2}
            placeholder="Escribe tu pregunta..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <button
            onClick={()=>send()}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white disabled:opacity-50"
          >
            {loading ? '...' : 'Enviar'}
          </button>
        </div>
      </main>

      <aside className="bg-white rounded-2xl shadow p-4 h-fit">
        <h2 className="font-semibold text-slate-700 mb-2">Preguntas de ejemplo</h2>
        <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
          {[
            '¿Cuál es tu nombre?',
            '¿Qué puedes hacer?',
            '¿Cómo agrego nuevas preguntas?',
            '¿Tienes documentación?',
            '¿Cuál es tu estado?',
            '¿Cómo proteges mis datos?',
            '¿Tienes límite de tiempo de respuesta?',
            '¿Cómo te despliego?',
            '¿Dónde guardas la información?',
            '¿Qué pasa si no entiendes?'
          ].slice(0,10).map((q, i) => (
            <li key={i}>
              <button onClick={()=>setInput(q)} className="hover:underline">{q}</button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

export default function App() {
  const [hash, setHash] = useState(window.location.hash || '#/chat');
  useEffect(() => {
    const onHash = () => setHash(window.location.hash || '#/chat');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="container mx-auto p-4">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Mini Chatbot</h1>
          <p className="text-sm text-slate-500">Docs API: <a className="text-blue-600 underline" href="/docs" target="_blank" rel="noreferrer">/docs</a></p>
        </div>
        <nav className="text-sm space-x-3">
          <a href="#/chat" className="text-blue-600 underline">Chat</a>
          <a href="#/admin" className="text-blue-600 underline">Admin</a>
        </nav>
      </header>
      {hash === '#/admin' ? <Admin /> : <Chat />}
    </div>
  );
}
