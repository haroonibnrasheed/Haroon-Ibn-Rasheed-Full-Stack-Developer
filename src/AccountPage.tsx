import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, CheckCircle2, KeyRound, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { supabase } from './lib/supabase';

type AccountMode = 'login' | 'signup' | 'forgot' | 'reset';
type Feedback = { kind: 'success' | 'error' | 'info'; message: string } | null;

const accountRedirectUrl = () => `${window.location.origin}${import.meta.env.BASE_URL}account`;

export default function AccountPage() {
  const [mode, setMode] = useState<AccountMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [session, setSession] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    if (hashParams.get('type') === 'recovery') setMode('reset');

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') setMode('reset');
      if (event === 'SIGNED_IN' && hashParams.get('type') === 'signup') {
        setFeedback({ kind: 'success', message: 'Your email is confirmed and your account is ready.' });
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setFeedback({ kind: 'error', message: 'We could not restore your session. Please sign in again.' });
      } else {
        setSession(data.session);
      }
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setFeedback({ kind: 'error', message: 'Unable to connect to the account service. Please try again.' });
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !session?.user?.id) {
      setIsAdmin(false);
      return;
    }
    let active = true;
    supabase.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle()
      .then(({ data, error }) => {
        if (active) setIsAdmin(!error && Boolean(data));
      });
    return () => { active = false; };
  }, [session?.user?.id]);

  function changeMode(nextMode: AccountMode) {
    setMode(nextMode);
    setFeedback(null);
    setPassword('');
    setConfirmPassword('');
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setFeedback(null);

    try {
      if (mode === 'signup') {
        if (password.length < 8) {
          setFeedback({ kind: 'error', message: 'Please choose a password with at least 8 characters.' });
          return;
        }
        if (password !== confirmPassword) {
          setFeedback({ kind: 'error', message: 'The passwords do not match.' });
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: accountRedirectUrl() },
        });
        if (error) {
          setFeedback({ kind: 'error', message: error.message });
          return;
        }
        if (data.session) {
          setSession(data.session);
          setFeedback({ kind: 'success', message: 'Your account has been created successfully.' });
        } else {
          setFeedback({
            kind: 'success',
            message: 'Your account request is ready. Check your inbox and open the confirmation link to activate your account.',
          });
          setMode('login');
          setPassword('');
          setConfirmPassword('');
        }
        return;
      }

      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setFeedback({ kind: 'error', message: error.message });
          return;
        }
        setSession(data.session);
        setFeedback({ kind: 'success', message: 'You are now signed in.' });
        return;
      }

      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: accountRedirectUrl(),
        });
        if (error) {
          setFeedback({ kind: 'error', message: error.message });
          return;
        }
        setFeedback({
          kind: 'success',
          message: 'When an account exists for this email, Supabase will send a secure password-reset link. Check your inbox.',
        });
        return;
      }

      if (mode === 'reset') {
        if (password.length < 8) {
          setFeedback({ kind: 'error', message: 'Please choose a password with at least 8 characters.' });
          return;
        }
        if (password !== confirmPassword) {
          setFeedback({ kind: 'error', message: 'The passwords do not match.' });
          return;
        }
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          setFeedback({ kind: 'error', message: error.message });
          return;
        }
        await supabase.auth.signOut();
        setSession(null);
        setPassword('');
        setConfirmPassword('');
        setMode('login');
        setFeedback({ kind: 'success', message: 'Your password has been updated. Sign in with your new password.' });
      }
    } catch {
      setFeedback({ kind: 'error', message: 'The request could not be completed. Please check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signOut();
    setBusy(false);
    if (error) {
      setFeedback({ kind: 'error', message: 'Sign out could not be completed. Please try again.' });
      return;
    }
    setSession(null);
    setIsAdmin(false);
    setFeedback({ kind: 'success', message: 'You have been signed out.' });
  }

  const titles: Record<AccountMode, string> = {
    login: 'Welcome back.',
    signup: 'Create your account.',
    forgot: 'Reset your password.',
    reset: 'Choose a new password.',
  };

  if (loading) {
    return <main className="account-screen"><div className="account-card"><p className="account-eyebrow">HIR / SECURE ACCOUNT</p><h1>Checking your session…</h1></div></main>;
  }

  if (!supabase) {
    return <main className="account-screen"><div className="account-card"><a className="account-back" href={import.meta.env.BASE_URL}><ArrowLeft size={15}/> Back to portfolio</a><p className="account-eyebrow">HIR / ACCOUNT</p><h1>Account service unavailable.</h1><p className="account-description">The website owner needs to configure the Supabase connection before accounts can be created.</p></div></main>;
  }

  return (
    <main className="account-screen">
      <section className="account-card" aria-labelledby="account-heading">
        <a className="account-back" href={import.meta.env.BASE_URL}><ArrowLeft size={15}/> Back to portfolio</a>
        <div className="account-mark"><span>HR</span><i /></div>
        <p className="account-eyebrow">HIR / SECURE ACCOUNT</p>

        {session ? (
          <>
            <h1 id="account-heading">You’re signed in.</h1>
            <p className="account-description">Your HIR account is active. You can safely sign out from this device at any time.</p>
            <div className="account-signed-user"><UserRound size={18}/><span>{session.user.email}</span><CheckCircle2 size={16}/></div>
            {isAdmin && <a className="account-primary account-admin-link" href={`${import.meta.env.BASE_URL}admin/`}>Open Admin Dashboard <ArrowUpRight size={16}/></a>}
            {!isAdmin && <p className="account-security-note"><ShieldCheck size={15}/> Public account access does not automatically grant private administrator permissions.</p>}
            {feedback && <p className={`account-feedback account-feedback--${feedback.kind}`} role="status">{feedback.message}</p>}
            <button className="account-secondary" type="button" disabled={busy} onClick={handleSignOut}>{busy ? 'Signing out…' : 'Sign out'}</button>
          </>
        ) : (
          <>
            <h1 id="account-heading">{titles[mode]}</h1>
            <p className="account-description">
              {mode === 'signup' && 'Join HIR with your email address. We’ll send a confirmation link to verify it.'}
              {mode === 'login' && 'Sign in to your HIR account using your email and password.'}
              {mode === 'forgot' && 'Enter your account email and we’ll send a secure password-reset link.'}
              {mode === 'reset' && 'Your reset link is verified. Set a new password for your account.'}
            </p>

            {mode !== 'reset' && (
              <div className="account-tabs" role="tablist" aria-label="Account options">
                <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => changeMode('login')}>Log in</button>
                <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => changeMode('signup')}>Sign up</button>
              </div>
            )}

            <form className="account-form" onSubmit={handleSubmit}>
              {mode !== 'reset' && (
                <label>
                  <span>Email address</span>
                  <div className="account-input-wrap"><Mail size={16}/><input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></div>
                </label>
              )}
              {(mode === 'login' || mode === 'signup' || mode === 'reset') && (
                <label>
                  <span>{mode === 'reset' ? 'New password' : 'Password'}</span>
                  <div className="account-input-wrap"><LockKeyhole size={16}/><input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'login' ? 'Enter your password' : 'At least 8 characters'}/></div>
                </label>
              )}
              {(mode === 'signup' || mode === 'reset') && (
                <label>
                  <span>Confirm password</span>
                  <div className="account-input-wrap"><KeyRound size={16}/><input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Enter the password again"/></div>
                </label>
              )}

              {mode === 'login' && <button type="button" className="account-forgot" onClick={() => changeMode('forgot')}>Forgot password?</button>}
              {feedback && <p className={`account-feedback account-feedback--${feedback.kind}`} role="status">{feedback.message}</p>}

              <button className="account-primary" type="submit" disabled={busy}>
                {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'login' ? 'Log in securely' : mode === 'forgot' ? 'Send reset link' : 'Update password'}
                {!busy && <ArrowUpRight size={16}/>}
              </button>
            </form>

            {mode === 'forgot' && <button type="button" className="account-text-link" onClick={() => changeMode('login')}>Back to login</button>}
            {mode === 'reset' && <p className="account-security-note"><ShieldCheck size={15}/> Use at least 8 characters and keep your password private.</p>}
            <div className="account-email-note"><Mail size={15}/><span>Confirmation and recovery links are sent by email. Your password is never emailed to you.</span></div>
          </>
        )}
      </section>
      <p className="account-footer-note">HAROON IBN RASHEED <span>·</span> PRIVATE BY DESIGN</p>
    </main>
  );
}
