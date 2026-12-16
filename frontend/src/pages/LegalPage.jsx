import Logo from '../components/ui/Logo';

/**
 * Terms of Service and Privacy Policy.
 *
 * Both live here because they share one layout and are short. Static text —
 * no state, no data fetching.
 */

const UPDATED = '9 September 2026';
const SUPPORT = 'support@classdb.org';

function Section({ title, children }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold mb-2">{title}</h2>
      <div className="space-y-3 text-muted-foreground font-medium leading-relaxed">{children}</div>
    </section>
  );
}

function Layout({ title, children }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="max-w-2xl w-[92%] mx-auto h-16 flex items-center">
          <a href="/" className="rounded-xl focus:outline-none focus:ring-2 focus:ring-accent">
            <Logo />
          </a>
        </div>
      </header>

      <main className="max-w-2xl w-[92%] mx-auto py-14">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground font-medium">Last updated {UPDATED}</p>
        {children}

        <p className="mt-12 pt-6 border-t border-border text-sm">
          <a href="/" className="text-accent font-bold hover:underline">← Back to ClassDB</a>
        </p>
      </main>
    </div>
  );
}

function Mail() {
  return <a href={`mailto:${SUPPORT}`} className="text-accent hover:underline">{SUPPORT}</a>;
}

export function TermsPage() {
  return (
    <Layout title="Terms of Service">
      <Section title="1. Who can use ClassDB">
        <p>
          You need a valid university email address to sign in. ClassDB is for students sharing
          study materials with other students at their school. One account per person.
        </p>
      </Section>

      <Section title="2. Your account">
        <p>
          You sign in with a link sent to your email, so keep access to that inbox secure. Anything
          done through your account is your responsibility. Don't share your sign-in links.
        </p>
      </Section>

      <Section title="3. What you can upload">
        <p>
          Only upload material you created yourself or otherwise have the right to share. Do not
          upload anything that breaks your school's academic integrity rules — that includes current
          exams, answer keys, or graded work that isn't yours to distribute.
        </p>
        <p>
          You confirm this each time you upload. You keep ownership of what you upload, and you give
          us permission to store it and show it to other verified students.
        </p>
      </Section>

      <Section title="4. Moderation">
        <p>
          Every upload is reviewed before it appears. We can reject or remove anything, and suspend
          accounts that break these terms, without notice.
        </p>
      </Section>

      <Section title="5. Copyright">
        <p>
          If you believe something here infringes your copyright, email <Mail /> with a link to the
          material and proof you own it. We remove infringing material when notified.
        </p>
      </Section>

      <Section title="6. Free, and provided as-is">
        <p>
          ClassDB is free. There is no warranty of any kind — material is uploaded by students and
          we don't check it for accuracy. We may change or discontinue the service at any time.
        </p>
      </Section>

      <Section title="7. Contact">
        <p>Questions about these terms: <Mail />.</p>
      </Section>
    </Layout>
  );
}

export function PrivacyPage() {
  return (
    <Layout title="Privacy Policy">
      <Section title="1. What we collect">
        <p>
          Your university email address, and the files you upload along with the details you enter
          about them — title, document type, and the course, professor, or term.
        </p>
        <p>
          That's it. No analytics, no advertising, no tracking cookies, and no third-party trackers.
        </p>
      </Section>

      <Section title="2. Why we collect it">
        <p>
          Your email confirms you're a student and is how you sign in. Upload details are what make
          materials findable by course and professor.
        </p>
      </Section>

      <Section title="3. What other people can see">
        <p>
          Other signed-in students can see the email address of whoever uploaded a file, so upload
          only if you're comfortable with that. Nothing is visible to people who aren't signed in.
        </p>
      </Section>

      <Section title="4. Who we share it with">
        <p>
          Only the services needed to run ClassDB: Amazon Web Services for hosting, Resend for
          sending sign-in emails, and Cloudflare for serving traffic. We do not sell your data or
          share it for advertising.
        </p>
      </Section>

      <Section title="5. Cookies">
        <p>
          We don't use tracking cookies. When you sign in, your browser stores a sign-in token so
          you stay signed in. Clearing your browser data signs you out.
        </p>
      </Section>

      <Section title="6. Security">
        <p>
          Traffic is encrypted with HTTPS, and uploaded files are only served to signed-in students.
          No system is perfectly secure, so please don't upload anything sensitive or personal.
        </p>
      </Section>

      <Section title="7. Deleting your data">
        <p>
          Email <Mail /> and we'll delete your account and everything you've uploaded.
        </p>
      </Section>

      <Section title="8. Contact">
        <p>Questions about privacy: <Mail />.</p>
      </Section>
    </Layout>
  );
}
