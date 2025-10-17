'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleLogin(e) {
    e.preventDefault();
    const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('token', data.token);
      // router.push('/dashboard');
      router.push('/');
    } else {
      setError(data.error);
    }
  }

  return (
    <>
      <form onSubmit={handleLogin}>
        <h2>Login</h2>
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
        <button type="submit" className='auth-button'>Login</button>
        <p>{error}</p>
      </form>

      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        <button onClick={() => router.push('/register')} style={{ background: 'none', border: 'none', color: '#3498db', cursor: 'pointer' }}>
          New user? Register here
        </button>
      </div>
    </>
  );
}
