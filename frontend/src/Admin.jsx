import React, { useState } from 'react';

export default function Admin() {
  const [token, setToken] = useState(localStorage.getItem('jwt') || '');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [form, setForm] = useState({ pregunta: '', respuesta: '', tags: '' });
  const [msg, setMsg] = useState('');

  const saveToken = (t) => {
    localStorage.setItem('jwt', t);
    setToken(t);
  };

  const getToken = async () => {
    try {
      const res = await fetch('/api/auth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) {
        saveToken(data.token);
        setMsg('Token obtenido ✅');
      } else {
        setMsg(data.error || 'Error al obtener token');
      }
    } catch {
      setMsg('Error de red');
    }
  };

  const createIntent = async () => {
    if (!token) return setMsg('Primero obtén un token');
    try {
      const res = await fetch('/api/intents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (res.ok) {
        setMsg('Intención creada ✅');
        setForm({ pregunta: '', respuesta: '', tags: '' });
      } else {
        setMsg(data.error || 'Error al crear intención');
      }
    } catch {
      setMsg('Error de red');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow p-4">
      <h1 className="text-xl font-bold mb-2">Admin — Entrenar bot</h1>
      <section className="mb-4">
        <h2 className="font-semibold mb-2">1) Obtener token (demo)</h2>
        <div className="grid grid-cols-2 gap-2">
          <input className="border rounded p-2" value={username} onChange={e=>setUsername(e.target.value)} placeholder="username" />
          <input className="border rounded p-2" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="password" />
        </div>
        <button onClick={getToken} className="mt-2 px-3 py-2 bg-slate-800 text-white rounded">Obtener token</button>
        <p className="text-xs text-slate-500 mt-1">Token: <span className="break-all">{token || '(vacío)'}</span></p>
      </section>
      <section>
        <h2 className="font-semibold mb-2">2) Crear intención</h2>
        <input className="border rounded p-2 w-full mb-2" placeholder="Pregunta" value={form.pregunta} onChange={e=>setForm({...form, pregunta: e.target.value})} />
        <textarea className="border rounded p-2 w-full mb-2" rows={4} placeholder="Respuesta" value={form.respuesta} onChange={e=>setForm({...form, respuesta: e.target.value})} />
        <input className="border rounded p-2 w-full mb-2" placeholder="Tags (opcional)" value={form.tags} onChange={e=>setForm({...form, tags: e.target.value})} />
        <button onClick={createIntent} className="px-3 py-2 bg-blue-600 text-white rounded">Guardar</button>
      </section>
      {msg && <p className="mt-3 text-sm text-slate-700">{msg}</p>}
    </div>
  );
}
