// import React, { useState } from 'react';
// import { supabase } from '../lib/supabaseClient';

// export default function Login() {
//   const [email, setEmail] = useState('');

//   async function signIn() {
//     const { error } = await supabase.auth.signInWithOtp({ email });
//     if (error) return alert(error.message);
//     alert('Magic link sent to your email.');
//   }

//   return (
//     <div className="max-w-md mx-auto p-8">
//       <h1 className="text-2xl font-semibold mb-4">Sign in</h1>
//       <input
//         className="w-full p-2 border rounded mb-4"
//         placeholder="you@example.com"
//         value={email}
//         onChange={(e) => setEmail(e.target.value)}
//       />
//       <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={signIn}>
//         Send magic link
//       </button>
//     </div>
//   );
// }


// src/pages/Login.tsx
import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';

function validateEmail(email: string) {
  return /\S+@\S+\.\S+/.test(email);
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [phase, setPhase] = useState<'idle'|'sending'|'sent'|'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  async function sendMagicLink(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setMessage(null);

    if (!validateEmail(email)) {
      setMessage('Please enter a valid email address.');
      setPhase('error');
      return;
    }

    try {
      setPhase('sending');
      // send a magic link (email)
      const { error } = await supabase.auth.signInWithOtp({ email });
      if (error) {
        console.error('signInWithOtp error', error);
        setMessage(error.message || 'Failed to send verification link.');
        setPhase('error');
        return;
      }
      setPhase('sent');
      setMessage(`A sign-in link was sent to ${email}. Check your inbox (and spam).`);
    } catch (err: any) {
      console.error('unexpected sign-in error', err);
      setMessage(err?.message ?? 'Unexpected error');
      setPhase('error');
    }
  }

  function reset() {
    setEmail('');
    setPhase('idle');
    setMessage(null);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-[rgba(255,255,255,0.02)] rounded-xl p-8 shadow-lg border border-[rgba(255,255,255,0.03)]">
          <div className="text-center mb-6">
            <div className="text-2xl header-brand text-white">Labmentix Drive</div>
            <div className="mt-2 text-sm text-muted">Securely store and share your files</div>
          </div>

          {phase !== 'sent' ? (
            <form onSubmit={sendMagicLink} className="space-y-4">
              <label className="block text-sm font-medium text-muted">Email address</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="you@company.com"
                className="w-full px-4 py-3 rounded bg-[rgba(255,255,255,0.01)] border border-[rgba(255,255,255,0.04)] focus:outline-none focus:ring-2 focus:ring-[rgba(124,58,237,0.18)]"
                required
              />

              <div className="flex items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={phase === 'sending'}
                  className="flex-1 px-4 py-2 rounded bg-[linear-gradient(90deg,var(--lm-violet),var(--lm-violet-600))] text-white font-medium"
                >
                  {phase === 'sending' ? 'Sending…' : 'Send verification link'}
                </button>
              </div>

              <div className="text-xs text-muted">
                By signing in you agree to Labmentix Drive terms. We will send a secure verification link to your email.
              </div>

              {phase === 'error' && message && <div className="mt-2 text-sm text-red-400">{message}</div>}
            </form>
          ) : (
            <div className="space-y-4 text-center">
              <div className="text-sm text-muted">Check your inbox</div>
              <div className="text-white">{email}</div>
              <div className="text-xs text-muted">A link has been sent to your email — click it to sign in.</div>

              <div className="flex gap-3 justify-center mt-4">
                <button onClick={reset} className="px-3 py-2 rounded border border-[rgba(255,255,255,0.06)] text-sm text-white">
                  Use different email
                </button>
                <button
                  onClick={sendMagicLink}
                  className="px-3 py-2 rounded bg-[linear-gradient(90deg,var(--lm-violet),var(--lm-violet-600))] text-white text-sm"
                >
                  Resend link
                </button>
              </div>

              {message && <div className="text-xs text-muted mt-3">{message}</div>}
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-xs text-muted">
          Trouble signing in? Contact your admin or check your spam folder.
        </div>
      </div>
    </div>
  );
}
