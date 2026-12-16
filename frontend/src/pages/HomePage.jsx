import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, clearToken } from '../api';
import Logo from '../components/ui/Logo';
import {
  Search, BookOpen, Upload, GraduationCap, Users, ShieldCheck, Lock,
  FileText, Download, ChevronDown, ArrowRight, Mail,
} from 'lucide-react';

/**
 * ClassDB — Landing Page
 *
 * Everything below the nav is static marketing content. The example materials
 * are illustrative and clearly labelled as such: the real library lives behind
 * authentication, because /search/materials requires a session token.
 */

const FEATURES = [
  {
    icon: Search,
    tint: 'text-primary bg-primary/10 border-primary/20',
    title: 'Verified materials',
    desc: 'High-quality notes, exams, and guides from verified students.',
  },
  {
    icon: BookOpen,
    tint: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    title: 'Search by course',
    desc: 'Find materials for your classes in seconds.',
  },
  {
    icon: Upload,
    tint: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    title: 'Download and contribute',
    desc: 'Get the materials you need and help other students by sharing yours.',
  },
];

const TRUST = [
  { icon: GraduationCap, label: 'Verified students only' },
  { icon: Users, label: 'Free for everyone' },
  { icon: ShieldCheck, label: 'DMCA compliant' },
];

const COMMUNITY = [
  {
    icon: GraduationCap,
    title: 'Verified students only',
    desc: 'Every user is a real student. No bots, no fake accounts.',
  },
  {
    icon: Lock,
    title: 'Free to use',
    desc: 'Access and share materials without any paywalls.',
  },
  {
    icon: ShieldCheck,
    title: 'DMCA compliant',
    desc: 'We take copyright seriously and respond to takedown requests promptly.',
  },
];

// Illustrative only — not real uploads.
const EXAMPLES = [
  {
    course: 'BIO 101 — Midterm Review',
    tags: ['Biology', 'Practice Exam'],
    tint: 'text-primary bg-primary/10 border-primary/20',
    name: 'Sarah K.',
    size: '2.4 MB',
    date: 'Jan 10, 2026',
  },
  {
    course: 'ECON 202 — Lecture Notes',
    tags: ['Economics', 'Lecture Notes'],
    tint: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    name: 'Marcus T.',
    size: '1.8 MB',
    date: 'Jan 8, 2026',
  },
  {
    course: 'CHEM 110 — Practice Exam',
    tags: ['Chemistry', 'Practice Exam'],
    tint: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    name: 'Priya S.',
    size: '3.1 MB',
    date: 'Jan 5, 2026',
  },
];

const SUPPORT_EMAIL = 'support@classdb.org';
const mailto = (subject) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;

// Product links are in-page anchors; everything else opens a pre-filled email,
// since there are no Help/Legal pages to link to yet.
const FOOTER_LINKS = [
  {
    heading: 'Product',
    items: [
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Browse materials', href: '#browse' },
      { label: 'For students', href: '#community' },
    ],
  },
  {
    heading: 'Support',
    items: [
      { label: 'Help center', href: mailto('ClassDB help request') },
      { label: 'Contact us', href: mailto('ClassDB enquiry') },
      { label: 'DMCA', href: mailto('DMCA takedown request') },
      { label: 'Report a problem', href: mailto('Problem report') },
    ],
  },
  {
    heading: 'Legal',
    items: [
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
    ],
  },
];

function initials(name) {
  return name.split(' ').map((part) => part[0]).join('').toUpperCase();
}

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export default function HomePage() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then(() => setIsLoggedIn(true))
      .catch(() => {
        clearToken();
        setIsLoggedIn(false);
      });
  }, []);

  const go = () => navigate(isLoggedIn ? '/dashboard' : '/login');

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* ---------------- Nav ---------------- */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-6xl w-[92%] mx-auto h-16 flex items-center justify-between">
          <a
            href="/"
            className="rounded-xl focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <Logo />
          </a>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <button onClick={() => scrollTo('how-it-works')} className="hover:text-foreground transition-colors">How it works</button>
            <button onClick={() => scrollTo('browse')} className="hover:text-foreground transition-colors">Browse materials</button>
            <button onClick={() => scrollTo('community')} className="hover:text-foreground transition-colors">For students</button>
          </div>

          <button onClick={go} className="btn-premium px-5 py-2 text-sm">
            {isLoggedIn ? 'Dashboard' : 'Sign in'}
          </button>
        </div>
      </nav>

      {/* ---------------- Hero ---------------- */}
      <header className="relative overflow-hidden border-b border-border">
        {/* Ambient glow */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-0 w-[38rem] h-[38rem] rounded-full bg-primary/20 blur-[130px]" />

        <div className="max-w-6xl w-[92%] mx-auto py-20 md:py-28 grid lg:grid-cols-2 gap-16 items-center relative">
          <div className="animate-fade-in">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Study smarter with
              <br />
              <span className="text-accent">verified</span> materials
            </h1>
            <p className="mt-6 text-lg text-muted-foreground font-medium max-w-md leading-relaxed">
              Access high-quality practice exams, lecture notes, and study guides — shared by verified students.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-4">
              <button onClick={go} className="btn-premium px-7 py-3.5 inline-flex items-center justify-center gap-2">
                Get started for free <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button onClick={() => scrollTo('how-it-works')} className="btn-secondary-premium px-7 py-3.5">
                How it works
              </button>
            </div>

            <ul className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4">
              {TRUST.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
                  <item.icon className="w-5 h-5 text-accent" aria-hidden="true" />
                  {item.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Floating document cards — CSS, no image asset */}
          <div aria-hidden="true" className="relative h-80 sm:h-96 hidden lg:block">
            {[
              { pos: 'top-0 right-16 rotate-6', tint: 'bg-emerald-400', delay: '0s', w: 'w-44' },
              { pos: 'top-10 right-0 rotate-12', tint: 'bg-amber-400', delay: '1.5s', w: 'w-40' },
              { pos: 'top-24 right-28 -rotate-3', tint: 'bg-primary', delay: '0.8s', w: 'w-52' },
            ].map((card, i) => (
              <div
                key={i}
                className={`absolute ${card.pos} ${card.w} rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md p-4 shadow-2xl animate-float`}
                style={{ animationDelay: card.delay }}
              >
                <div className={`w-7 h-7 rounded-md ${card.tint} mb-4`} />
                <div className="space-y-2">
                  {[5, 4, 5, 3].map((w, j) => (
                    <div key={j} className="h-1.5 rounded-full bg-white/15" style={{ width: `${w * 18}%` }} />
                  ))}
                </div>
              </div>
            ))}
            <p className="absolute bottom-2 right-2 font-hand text-accent text-xl leading-tight text-right">
              Real materials.<br />Real students.<br />A brighter you.
            </p>
          </div>
        </div>
      </header>

      {/* ---------------- Features ---------------- */}
      <section id="how-it-works" className="py-20 border-b border-border scroll-mt-16">
        <div className="max-w-6xl w-[92%] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Everything you need to study better</h2>
            <p className="mt-3 text-muted-foreground font-medium">
              Find, download, and share study materials from students at your school.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((item) => (
              <div key={item.title} className="rounded-2xl border border-border bg-card p-7">
                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 ${item.tint}`}>
                  <item.icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground font-medium leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Built by students ---------------- */}
      <section className="py-20 bg-secondary/30 border-b border-border">
        <div className="max-w-6xl w-[92%] mx-auto grid lg:grid-cols-[1fr_auto_1fr_1fr] gap-10 lg:gap-14 items-start">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Built by students,<br />for students
            </h2>
            <p className="mt-5 text-muted-foreground font-medium leading-relaxed">
              ClassDB is a student-powered platform that makes high-quality study materials accessible to everyone.
            </p>
          </div>

          <div aria-hidden="true" className="hidden lg:block w-px self-stretch bg-border" />

          {[
            { icon: Users, title: 'No paywalls', desc: 'Free to use, forever. No hidden fees.' },
            { icon: ShieldCheck, title: 'Verified contributors', desc: 'Real students. Real materials. A stronger community.' },
          ].map((item) => (
            <div key={item.title}>
              <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                <item.icon className="w-6 h-6 text-accent" aria-hidden="true" />
              </div>
              <h3 className="font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-muted-foreground font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Browse (illustrative) ---------------- */}
      <section id="browse" className="py-20 border-b border-border scroll-mt-16">
        <div className="max-w-4xl w-[92%] mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Browse study materials</h2>
            <p className="mt-3 text-muted-foreground font-medium">
              Search for your course and find exactly what you need.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            {/* Submitting sends you to sign-in — the real library requires an account */}
            <form
              onSubmit={(e) => { e.preventDefault(); go(); }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <label htmlFor="course-search" className="sr-only">Search for a course</label>
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <input
                  id="course-search"
                  type="search"
                  placeholder="Search for a course (e.g. BIO 101, Calculus, Psychology...)"
                  className="input-premium pl-11"
                />
              </div>
              <button type="submit" className="btn-premium px-7 py-3">Search</button>
            </form>

            <div className="mt-4 flex flex-wrap gap-3">
              {['All subjects', 'All document types', 'Most recent'].map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={go}
                  className="btn-secondary-premium px-4 py-2 text-sm inline-flex items-center gap-2"
                >
                  {label} <ChevronDown className="w-4 h-4" aria-hidden="true" />
                </button>
              ))}
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Example materials
            </p>

            <ul className="mt-3 space-y-3">
              {EXAMPLES.map((m) => (
                <li
                  key={m.course}
                  className="rounded-xl border border-border bg-background/60 p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div className={`w-11 h-11 shrink-0 rounded-xl border flex items-center justify-center ${m.tint}`}>
                    <FileText className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-bold truncate">{m.course}</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {m.tags.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-md bg-secondary text-xs font-semibold text-muted-foreground">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div aria-hidden="true" className="w-9 h-9 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center text-xs font-bold text-accent">
                      {initials(m.name)}
                    </div>
                    <div className="text-xs font-medium">
                      <p className="text-foreground">{m.name}</p>
                      <p className="text-muted-foreground">Verified student</p>
                    </div>
                  </div>

                  <div className="hidden lg:block text-xs text-muted-foreground font-medium text-right shrink-0">
                    <p>{m.size}</p>
                    <p>{m.date}</p>
                  </div>

                  <button
                    onClick={go}
                    className="btn-secondary-premium p-2.5 shrink-0"
                    aria-label={`Sign in to download ${m.course}`}
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-6 text-center">
              <button onClick={go} className="text-accent font-bold text-sm inline-flex items-center gap-1.5 hover:underline">
                Sign in to browse the full library <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Community ---------------- */}
      <section id="community" className="py-20 border-b border-border scroll-mt-16">
        <div className="max-w-5xl w-[92%] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">A safe and open study community</h2>
            <p className="mt-3 text-muted-foreground font-medium">
              We're committed to making education more accessible, fair, and secure.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10 text-center">
            {COMMUNITY.map((item) => (
              <div key={item.title} className="flex flex-col items-center">
                <item.icon className="w-8 h-8 text-accent mb-4" aria-hidden="true" />
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="py-20">
        <div className="max-w-5xl w-[92%] mx-auto">
          <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/25 via-primary/10 to-accent/10 px-8 py-14 text-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.15]"
              style={{
                backgroundImage: 'radial-gradient(currentColor 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
            />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent mb-4">
                Join thousands of students
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4">
                Ready to ace your next exam?
              </h2>
              <p className="text-muted-foreground font-medium max-w-lg mx-auto mb-9">
                Get instant access to verified study materials and join a community of students helping students.
              </p>
              <button onClick={go} className="btn-premium px-8 py-4 inline-flex items-center gap-2">
                Get started — it's free <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-border py-14">
        <div className="max-w-6xl w-[92%] mx-auto grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-3">
              <Logo className="w-8 h-8" textClass="text-lg" />
            </div>
            <p className="text-sm text-muted-foreground font-medium">Better materials. Brighter futures.</p>
          </div>

          {FOOTER_LINKS.map((col) => (
            <div key={col.heading}>
              <h3 className="font-bold text-sm mb-3">{col.heading}</h3>
              <ul className="space-y-2">
                {col.items.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="text-sm text-muted-foreground font-medium hover:text-accent transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="max-w-6xl w-[92%] mx-auto mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground font-medium">
            © {new Date().getFullYear()} ClassDB. All rights reserved.
          </p>
          <a
            href="mailto:support@classdb.org"
            aria-label="Email ClassDB support"
            className="text-muted-foreground hover:text-accent transition-colors"
          >
            <Mail className="w-5 h-5" aria-hidden="true" />
          </a>
        </div>
      </footer>
    </div>
  );
}
