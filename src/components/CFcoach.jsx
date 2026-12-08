import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import api from '@/lib/api';
import { useAuth } from '@/context/useAuth';

const COACH_ENDPOINT = '/cf/coach/';

const QUICK_PROMPTS = [
  {
    title: 'Weakest Tags',
    subtitle: 'Find low solve-rate topics & drill plan',
    prompt: 'Analyze my weakest tags (min 5 attempts) and give me a focused practice plan.',
  },
  {
    title: 'Contest Trend',
    subtitle: 'Last 10 rounds & rank stability',
    prompt: 'Review my last 10 contests, recent rank stability, and what is holding my rating back.',
  },
  {
    title: 'Rating Bottleneck',
    subtitle: 'Solved distribution by difficulty',
    prompt: 'Based on my solved rating buckets and verdicts, what problem rating range should I grind next?',
  },
  {
    title: 'Next Rank Path',
    subtitle: 'Concrete steps from current rating',
    prompt: 'Give me a 2-week training roadmap tailored to my current rating, max rating, and verdict breakdown.',
  },
];

const WAVE_BARS = [28, 52, 36, 74, 48, 88, 62, 40, 78, 54, 92, 60, 44, 70, 38, 64, 46, 30];

function FourPointStar({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
    </svg>
  );
}

/** Lightweight safe formatter for bold, inline code, and bullet lines in coach replies */
function FormattedReply({ text }) {
  const renderInline = (line) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={idx}
            className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px] text-[#f3dca6]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  const lines = text.replace(/<br\s*\/?\s*>/gi, '\n').split('\n');
  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-200/95">
      {lines.map((raw, i) => {
        const trimmed = raw.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        const isBullet = /^[-*•]\s+/.test(trimmed);
        const content = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed;

        if (isBullet) {
          return (
            <div key={i} className="flex items-start gap-2.5 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8c98e]/85" />
              <p className="flex-1">{renderInline(content)}</p>
            </div>
          );
        }
        return <p key={i}>{renderInline(content)}</p>;
      })}
    </div>
  );
}

export const CFCoach = ({ endpoint = COACH_ENDPOINT, embedded = false, initialHandle: suppliedHandle = '' }) => {
  const { user, signInWithGoogle, isSigningIn } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const initialHandle =
    suppliedHandle || location.state?.userId || searchParams.get('handle') || '';

  const [handleInput, setHandleInput] = useState(initialHandle);
  const [activeHandle, setActiveHandle] = useState(initialHandle.trim());
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const lockHandle = (e) => {
    e?.preventDefault();
    const cleaned = handleInput.trim();
    if (!cleaned) {
      setError('Enter a Codeforces handle first.');
      return;
    }
    setError('');
    if (cleaned.toLowerCase() !== activeHandle.toLowerCase()) {
      setActiveHandle(cleaned);
      setMessages([]);
    }
    inputRef.current?.focus();
  };

  const sendMessage = async (overrideText) => {
    const text = (overrideText ?? draft).trim();
    const targetHandle = (activeHandle || handleInput).trim();

    if (!user) {
      setError('Sign in with Google to use CF Coach.');
      return;
    }
    if (!targetHandle) {
      setError('Set a Codeforces handle before asking the coach.');
      return;
    }
    if (!text || isGenerating) return;

    if (!activeHandle) setActiveHandle(targetHandle);

    const historyPayload = messages.slice(-6).map((m) => ({
      sender: m.sender,
      // The backend serializer caps each history message at 1,500 characters.
      content: m.content.slice(-1500),
    }));

    const userMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setDraft('');
    setError('');
    setIsGenerating(true);

    try {
      const res = await api.post(endpoint, {
        userId: targetHandle,
        currentMsg: text,
        history: historyPayload,
      });
      const data = res.data || {};

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          content: data.reply || 'No response returned.',
        },
      ]);
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data || {};
      const message = status === 429
        ? data.error || 'Rate limit reached (4 req/min). Wait a few seconds.'
        : status === 401 || status === 403
          ? 'Authentication required. Please sign in again.'
          : data.error || data.detail || err.message || 'Could not reach CF Coach.';
      setError(message);
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      setDraft(text);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  return (
    <div className={`${embedded ? 'min-h-[620px] rounded-2xl' : 'min-h-screen'} w-full bg-zinc-950 text-zinc-100`}>
      {!embedded && <Navbar />}

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">CodeSphere · Practice</p>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">CF Coach</h1>
            <p className="mt-1 max-w-2xl text-sm text-zinc-400">
              Get practical advice based on a Codeforces profile, submissions, and contest history.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300">
            <span className={`h-2 w-2 rounded-full ${isGenerating ? 'animate-pulse bg-blue-400' : activeHandle ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
            {isGenerating ? 'Analyzing' : activeHandle ? 'Ready' : 'Handle needed'}
          </span>
        </header>

        <div className="grid min-w-0 gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="flex flex-col gap-4">
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <h2 className="text-sm font-semibold text-white">Codeforces profile</h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">Choose the handle the coach should analyze.</p>
              <form onSubmit={lockHandle} className="mt-4">
                <label htmlFor="cf-handle-input" className="mb-2 block text-xs font-medium text-zinc-300">Handle</label>
                <div className="flex gap-2">
                  <input
                    id="cf-handle-input"
                    type="text"
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    placeholder="e.g. tourist"
                    autoComplete="off"
                    className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                  <button type="submit" className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400/50">
                    Set
                  </button>
                </div>
              </form>
              <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3 text-xs">
                <span className="text-zinc-500">Active handle</span>
                <span className="max-w-36 truncate font-medium text-zinc-200">{activeHandle ? `@${activeHandle}` : 'Not set'}</span>
              </div>
            </section>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="mb-3">
                <h2 className="text-sm font-semibold text-white">Quick prompts</h2>
                <p className="mt-1 text-xs text-zinc-400">Start with a focused review.</p>
              </div>
              <div className="space-y-2">
                {QUICK_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => void sendMessage(item.prompt)}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-left transition hover:border-blue-500/50 hover:bg-zinc-800/70 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="block text-sm font-medium text-zinc-200">{item.title}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-zinc-500">{item.subtitle}</span>
                  </button>
                ))}
              </div>
            </section>
          </aside>

          <section className="flex min-h-[620px] min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3 sm:px-5">
              <div>
                <h2 className="text-sm font-semibold text-white">Coaching chat</h2>
                <p className="mt-0.5 text-xs text-zinc-500">{activeHandle ? `Reviewing @${activeHandle}` : 'Set a handle to start a review'}</p>
              </div>
              {messages.length > 0 && (
                <button type="button" onClick={() => setMessages([])} className="rounded-lg px-3 py-1.5 text-xs text-zinc-400 transition hover:bg-zinc-800 hover:text-white">
                  Clear chat
                </button>
              )}
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
              {messages.length === 0 ? (
                <div className="flex min-h-[430px] flex-col items-center justify-center px-4 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-300">
                    <FourPointStar className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">Your training partner</h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-zinc-400">
                    Ask about weak tags, rating progress, or contest performance. Replies use your Codeforces data.
                  </p>
                  {!user && (
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      disabled={isSigningIn}
                      className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
                    >
                      {isSigningIn ? 'Opening Google…' : 'Sign in to use CF Coach'}
                    </button>
                  )}
                </div>
              ) : messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[90%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${msg.sender === 'user' ? 'bg-blue-600 text-white' : 'border border-zinc-800 bg-zinc-950 text-zinc-200'}`}>
                    <p className={`mb-1 text-[11px] font-medium ${msg.sender === 'user' ? 'text-blue-100/80' : 'text-zinc-500'}`}>
                      {msg.sender === 'user' ? activeHandle || 'You' : 'CF Coach'}
                    </p>
                    {msg.sender === 'bot' ? <FormattedReply text={msg.content} /> : <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>}
                  </div>
                </div>
              ))}
              {isGenerating && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-400">
                    Reviewing {activeHandle}&apos;s Codeforces data…
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {error && (
              <div role="alert" className="mx-4 mb-3 rounded-lg border border-red-900/70 bg-red-950/40 px-3 py-2 text-sm text-red-300 sm:mx-5">
                {error}
              </div>
            )}

            <div className="border-t border-zinc-800 p-3 sm:p-4">
              <div className="flex items-end gap-2 rounded-xl border border-zinc-700 bg-zinc-950 p-2 focus-within:border-blue-500/70">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={activeHandle ? `Ask about @${activeHandle}…` : 'Set a Codeforces handle first…'}
                  className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-zinc-600"
                />
                <button
                  type="button"
                  disabled={isGenerating || !draft.trim()}
                  onClick={() => void sendMessage()}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
                >
                  {isGenerating ? 'Sending…' : 'Send'}
                </button>
              </div>
              <p className="mt-2 px-1 text-[11px] text-zinc-500">Enter to send · Shift+Enter for a new line</p>
            </div>
          </section>
        </div>
      </main>
    </div>

  );
};

export default CFCoach;