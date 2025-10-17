'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterForm() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [message, setMessage] = useState('');
  const router = useRouter();

  async function handleRegister(e) {
    e.preventDefault();
    const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setMessage(data.message || data.error);
  }

  return (
    <>
      <form onSubmit={handleRegister}>
        <h2>Register</h2>
        <input
          type="text"
          placeholder="Username"
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button type="submit" className='auth-button'>Register</button>
        <p>{message}</p>
      </form>

      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        <button onClick={() => router.push('/login')} style={{ background: 'none', border: 'none', color: '#3498db', cursor: 'pointer' }}>
          Already registered? Login here
        </button>
      </div>
    </>
  );
}
