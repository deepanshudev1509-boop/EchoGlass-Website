import { CheckCircle2, Mail, Send } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { GITHUB_REPO } from '../lib/github';
import { setPageMeta } from '../lib/router';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General question');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setPageMeta({
      title: 'Contact — EchoGlass',
      description:
        'Reach the EchoGlass team for bug reports, feature suggestions, radio stream requests, or copyright notices.',
    });
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a short message (at least 10 characters).');
      return;
    }

    const subject = encodeURIComponent(`[EchoGlass] ${topic} from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${message.trim()}`
    );
    window.location.href = `mailto:deepanshudev1509@gmail.com?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-12 sm:px-6 lg:px-8 lg:pt-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Contact
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Have a bug report, icon style idea, radio stream request, or takedown
            notice? Reach out directly and we&apos;ll get back to you.
          </p>

          <div className="mt-10 space-y-6 border-t border-blue-200/10 pt-8 text-sm">
            <div>
              <p className="text-slate-400">Direct email</p>
              <a
                href="mailto:deepanshudev1509@gmail.com"
                className="mt-1 inline-flex items-center gap-2 font-medium text-blue-300 transition-colors hover:text-blue-200"
              >
                <Mail className="h-4 w-4" />
                deepanshudev1509@gmail.com
              </a>
            </div>
            <div>
              <p className="text-slate-400">Issue tracker &amp; releases</p>
              <a
                href={`https://github.com/${GITHUB_REPO}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block font-medium text-blue-300 transition-colors hover:text-blue-200"
              >
                github.com/{GITHUB_REPO}
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="glass-surface rounded-3xl p-6 sm:p-8">
            {submitted ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-blue-400" />
                <h2 className="font-display mt-4 text-2xl font-semibold text-white">
                  Message ready in your email app
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                  If your email client did not open automatically, email us directly at{' '}
                  <a
                    href="mailto:deepanshudev1509@gmail.com"
                    className="text-blue-300 underline underline-offset-4"
                  >
                    deepanshudev1509@gmail.com
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="mt-6 inline-flex h-10 items-center justify-center rounded-lg border border-blue-200/15 bg-white/5 px-5 text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-slate-200">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="glass-input mt-2 h-11 w-full rounded-xl px-4 text-sm placeholder:text-slate-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-slate-200">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="glass-input mt-2 h-11 w-full rounded-xl px-4 text-sm placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-200">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="glass-input mt-2 h-11 w-full rounded-xl px-4 text-sm"
                  >
                    <option value="General question" className="bg-[#050912]">General question</option>
                    <option value="Bug report" className="bg-[#050912]">Bug report</option>
                    <option value="Feature or icon idea" className="bg-[#050912]">Feature or icon idea</option>
                    <option value="Radio stream request" className="bg-[#050912]">Radio stream request</option>
                    <option value="DMCA / copyright" className="bg-[#050912]">DMCA / copyright</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-200">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what you need help with..."
                    className="glass-input mt-2 w-full rounded-xl px-4 py-3 text-sm leading-relaxed placeholder:text-slate-500"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-rose-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="glass-cta inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  Send message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
