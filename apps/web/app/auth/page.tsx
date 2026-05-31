'use client';
import { useState } from 'react';
import { supabaseBrowser } from '@/lib/supabase';

export default function AuthPage() {
  const sb = supabaseBrowser();
  const [email, setEmail] = useState('');

  async function signIn() {
    const { error } = await sb.auth.signInWithOtp({
      email,
      options:{ emailRedirectTo: `${location.origin}/learn` }
    });
    if (error) alert(error.message); else alert('Magic link sent!');
  }

  async function signOut() { await sb.auth.signOut(); location.reload(); }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <h2 className="text-xl font-semibold">Sign in</h2>
      <input className="w-full border rounded p-2" placeholder="email@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
      <button className="px-3 py-2 bg-black text-white rounded" onClick={signIn}>Send magic link</button>
      <button className="px-3 py-2 border rounded" onClick={signOut}>Sign out</button>
    </div>
  );
}
