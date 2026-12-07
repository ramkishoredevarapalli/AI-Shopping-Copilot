'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CheckCircle2, LockKeyhole, Mail, Smartphone, UserRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
export default function AuthPage() {
    const router = useRouter();
    const [mode, setMode] = useState('login');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    function switchMode(next) {
        setMode(next);
        setError('');
        if (next === 'register') {
            setEmail('');
        }
    }
    async function submit(event) {
        event.preventDefault();
        if (loading)
            return;
        setError('');
        if (mode === 'register' && password !== confirmPassword) {
            setError('The passwords do not match.');
            return;
        }
        setLoading(true);
        try {
            const response = await fetch(`/api/auth/${mode === 'login' ? 'login' : 'register'}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(mode === 'login' ? { email, password } : { fullName, email, password }),
            });
            const data = await response.json().catch(() => null);
            if (!response.ok)
                throw new Error(data?.message || 'We could not sign you in. Please try again.');
            const requestedPath = new URLSearchParams(window.location.search).get('next');
            const nextPath = requestedPath?.startsWith('/') && !requestedPath.startsWith('//') ? requestedPath : '/';
            router.replace(nextPath);
            router.refresh();
        }
        catch (caught) {
            setError(caught instanceof Error ? caught.message : 'We could not sign you in. Please try again.');
        }
        finally {
            setLoading(false);
        }
    }
    return <main className="auth-page">
    <header className="auth-topbar">
      <Link href="/" className="brand-mark" aria-label="AI-Shopping-Copilot home"><span className="brand-symbol">AI</span><span>AI-Shopping-Copilot</span></Link>
    </header>
    <div className="auth-layout">
      <section className="auth-story">
        <span className="auth-story-kicker"><Smartphone size={15}/> YOUR NEXT PHONE STARTS HERE</span>
        <h1>Find the phone<br />that feels <span>right.</span></h1>
        <p>Sign in to your AI-Shopping-Copilot account or create one to get started.</p>
        <div className="auth-benefits">
          <div><CheckCircle2 size={17}/><span>Recommendations matched to your budget</span></div>
          <div><CheckCircle2 size={17}/><span>Clear specifications and product sources</span></div>
          <div><CheckCircle2 size={17}/><span>A simple, secure account</span></div>
        </div>
        <div className="auth-device-art" aria-hidden="true"><div className="auth-device-glow"/><div className="auth-device"><div className="auth-device-camera camera-one"/><div className="auth-device-camera camera-two"/><div className="auth-device-camera camera-three"/><span>AI</span></div><div className="auth-device-shadow"/></div>
      </section>
      <section className="auth-form-wrap" aria-labelledby="auth-title">
        <div className="auth-card">
          <div className="auth-card-heading"><span className="auth-mini-icon"><LockKeyhole size={17}/></span><span className="auth-eyebrow">AI-SHOPPING-COPILOT ACCOUNT</span></div>
          <h2 id="auth-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-subtitle">{mode === 'login' ? 'Sign in to continue to your account.' : 'It takes just a moment to get started.'}</p>
          <div className="auth-tabs" role="tablist" aria-label="Account access">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Create account</button>
          </div>
          <form className="auth-form" onSubmit={submit}>
            {mode === 'register' && <label className="auth-field"><span>Full name</span><div><UserRound size={16}/><input autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} placeholder="Your name" required maxLength={100}/></div></label>}
            <label className="auth-field"><span>Email address</span><div><Mail size={16}/><input type="email" autoComplete={mode === 'login' ? 'email' : 'off'} value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required maxLength={254}/></div></label>
            <label className="auth-field"><span>Password</span><div><LockKeyhole size={16}/><input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" required minLength={8} maxLength={72}/></div></label>
            {mode === 'register' && <label className="auth-field"><span>Confirm password</span><div><LockKeyhole size={16}/><input type="password" autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Enter your password again" required minLength={8} maxLength={72}/></div></label>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16}/></button>
          </form>
          <p className="auth-terms">Your account details are protected. Passwords are securely hashed before storage.</p>
        </div>
        <p className="auth-help">For account help, contact the AI-Shopping-Copilot support team.</p>
      </section>
    </div>
  </main>;
}
