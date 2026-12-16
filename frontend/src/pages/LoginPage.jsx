import { useState } from 'react';
import { Mail, ArrowRight, ShieldCheck, FileText, Star, MailCheck, AlertCircle, Loader2 } from 'lucide-react';
import { loginWithEmail } from '../api';
import Logo from '../components/ui/Logo';

const TRUST = [
  { icon: ShieldCheck, label: 'Verified students only', tint: 'text-primary' },
  { icon: FileText, label: 'No paywalls', tint: 'text-accent' },
  { icon: Star, label: 'Free to use', tint: 'text-amber-400' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      const result = await loginWithEmail(email);
      setStatus('success');
      setMessage(result.message);
    } catch (err) {
      setStatus('error');
      setMessage(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Ambient glows, matching the landing page */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute -top-32 right-[8%] w-[34rem] h-[34rem] rounded-full bg-primary/20 blur-[130px]" />
        <div className="absolute -bottom-40 right-[-6%] w-[30rem] h-[30rem] rounded-full bg-accent/10 blur-[130px]" />
      </div>

      <div className="relative z-10 w-full max-w-md animate-slide-up">
        <div className="flex justify-center mb-12">
          <a href="/" className="rounded-xl focus:outline-none focus:ring-2 focus:ring-accent">
            <Logo className="w-11 h-11" textClass="text-3xl" />
          </a>
        </div>

        <div className="text-center mb-10">
          <div className="flex justify-center mb-5">
            <span className="inline-block px-3.5 py-1.5 rounded-full border border-accent/30 bg-accent/10 text-xs font-bold uppercase tracking-wider text-accent">
              Beta launch
            </span>
          </div>
          <h1 className="text-4xl sm:text-[2.75rem] font-extrabold tracking-tight leading-tight">
            Welcome to ClassDB
          </h1>
          <p className="mt-4 text-lg text-muted-foreground font-medium">
            Verified study materials from your peers
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card/70 backdrop-blur-xl p-7 sm:p-8 shadow-2xl">
          {status === 'success' ? (
            <div className="text-center py-4 animate-fade-in">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-400/10 border border-emerald-400/25 mb-6">
                <MailCheck className="w-8 h-8 text-emerald-400" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Check your inbox</h2>
              <p className="text-muted-foreground font-medium mb-6">
                We sent a magic link to <span className="text-accent font-bold break-all">{email}</span>
              </p>
              <p className="text-muted-foreground text-sm mb-7">
                The link expires in 15 minutes. Check your spam folder if you don't see it.
              </p>
              <button
                onClick={() => { setStatus('idle'); setEmail(''); setMessage(''); }}
                className="text-sm font-semibold text-muted-foreground hover:text-accent transition-colors"
              >
                ← Use a different email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="animate-fade-in">
              <label htmlFor="email" className="block text-sm font-bold mb-2">
                Student email
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
                />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@u.northwestern.edu"
                  required
                  autoComplete="email"
                  autoFocus
                  disabled={status === 'loading'}
                  aria-invalid={status === 'error'}
                  aria-describedby={status === 'error' ? 'login-error' : undefined}
                  className="input-premium pl-11 disabled:opacity-60"
                />
              </div>

              {status === 'error' && (
                <div
                  id="login-error"
                  role="alert"
                  className="mt-5 flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/25"
                >
                  <AlertCircle className="w-5 h-5 text-destructive mt-0.5 shrink-0" aria-hidden="true" />
                  <p className="text-destructive text-sm font-medium">{message}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading' || !email}
                /* Gradient stops at sky-600 rather than bright cyan: white text on
                   #0284c7 holds 3.6:1, which passes AA for bold text this size. */
                className="mt-6 w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-primary to-sky-600 shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-primary/40 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background inline-flex items-center justify-center gap-2"
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                    Sending magic link...
                  </>
                ) : (
                  <>
                    Send magic link <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <div className="mt-6 pt-6 border-t border-border">
                <p className="text-center text-muted-foreground text-xs font-medium">
                  During beta, only <span className="font-bold text-foreground">northwestern.edu</span> addresses are accepted. More schools soon.
                </p>
              </div>
            </form>
          )}
        </div>

        <ul className="mt-10 flex items-center justify-center divide-x divide-border">
          {TRUST.map((item) => (
            <li key={item.label} className="flex items-center gap-2 px-4 first:pl-0 last:pr-0">
              <item.icon className={`w-4 h-4 shrink-0 ${item.tint}`} aria-hidden="true" />
              <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">{item.label}</span>
            </li>
          ))}
        </ul>

        <p className="text-center text-muted-foreground text-xs mt-10 font-medium">
          By continuing, you agree to ClassDB's{' '}
          <span className="text-accent">Terms of Service</span> &amp;{' '}
          <span className="text-accent">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}
