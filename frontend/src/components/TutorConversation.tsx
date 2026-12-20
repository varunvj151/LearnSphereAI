import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  HelpCircle,
  Lightbulb,
  ListChecks,
  MessageSquarePlus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';

export type TutorModeId =
  | 'explain_simply'
  | 'explain_detail'
  | 'real_world_example'
  | 'analogy'
  | 'quiz_me'
  | 'hint'
  | 'summarize'
  | 'follow_up';

export interface TutorMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  mode?: TutorModeId;
  modeLabel?: string;
  componentName?: string;
  referenceBasis?: string;
  demo?: boolean;
  suggestedFollowUps?: string[];
  timestamp: string;
}

export const TUTOR_MODES: Array<{ id: TutorModeId; label: string; shortLabel: string }> = [
  { id: 'explain_simply', label: 'Explain Simply', shortLabel: 'Simple' },
  { id: 'explain_detail', label: 'Explain in Detail', shortLabel: 'Detail' },
  { id: 'real_world_example', label: 'Real-World Example', shortLabel: 'Example' },
  { id: 'analogy', label: 'Explain with an Analogy', shortLabel: 'Analogy' },
  { id: 'quiz_me', label: 'Quiz Me', shortLabel: 'Quiz me' },
  { id: 'hint', label: 'Give Me a Hint', shortLabel: 'Hint' },
  { id: 'summarize', label: 'Summarize', shortLabel: 'Summary' },
  { id: 'follow_up', label: 'Ask a Follow-up Question', shortLabel: 'Follow-up' },
];

export interface TutorConversationProps {
  lessonId: string;
  lessonTitle: string;
  subject: string;
  pathwayLabel: string;
  context: string;
  componentId?: string;
  componentName?: string;
  componentExplanation?: string;
  compact?: boolean;
}

function getChatKey(lessonId: string): string {
  return `ls_tutor_chat_${lessonId}`;
}

export function getSessionWrongAnswers(lessonId: string): string[] {
  try {
    const raw = sessionStorage.getItem(`ls_wrong_${lessonId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(-10) : [];
  } catch {
    return [];
  }
}

export function recordSessionWrongAnswer(lessonId: string, questionText: string): void {
  try {
    const prev = getSessionWrongAnswers(lessonId);
    const short = questionText.slice(0, 180);
    if (!prev.includes(short)) {
      sessionStorage.setItem(`ls_wrong_${lessonId}`, JSON.stringify([...prev, short].slice(-10)));
    }
  } catch {
    // Ignore storage restrictions
  }
}

function loadMessages(lessonId: string): TutorMessage[] {
  try {
    const raw = sessionStorage.getItem(getChatKey(lessonId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMessages(lessonId: string, messages: TutorMessage[]): void {
  try {
    sessionStorage.setItem(getChatKey(lessonId), JSON.stringify(messages.slice(-24)));
  } catch {
    // Ignore storage restrictions
  }
}

export function TutorConversation({
  lessonId,
  lessonTitle,
  subject,
  pathwayLabel,
  context,
  componentId,
  componentName,
  componentExplanation,
  compact = false,
}: TutorConversationProps) {
  const [messages, setMessages] = useState<TutorMessage[]>(() => loadMessages(lessonId));
  const [input, setInput] = useState('');
  const [selectedMode, setSelectedMode] = useState<TutorModeId>('explain_simply');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [lastRequest, setLastRequest] = useState<{ text: string; mode: TutorModeId } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(loadMessages(lessonId));
  }, [lessonId]);

  useEffect(() => {
    saveMessages(lessonId, messages);
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [lessonId, messages]);

  async function send(text: string, mode: TutorModeId) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const modeMeta = TUTOR_MODES.find((m) => m.id === mode) ?? TUTOR_MODES[0];
    setBusy(true);
    setError('');
    setLastRequest({ text: trimmed, mode });

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      mode,
      modeLabel: modeMeta.label,
      componentName,
      timestamp: new Date().toISOString(),
    };

    const historyPayload = messages.slice(-10).map((m) => ({ role: m.role, text: m.text }));
    const nextWithUser = [...messages, userMsg];
    setMessages(nextWithUser);
    setInput('');

    try {
      const r = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          lesson: lessonTitle,
          lessonId,
          subject,
          pathway: pathwayLabel,
          level: pathwayLabel,
          context,
          componentId,
          componentName,
          componentExplanation,
          mode,
          history: historyPayload,
          incorrectAnswers: getSessionWrongAnswers(lessonId),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d?.error || 'Tutor request failed');

      const botMsg: TutorMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: d.answer,
        mode: d.mode,
        modeLabel: d.modeLabel || modeMeta.label,
        componentName,
        referenceBasis: d.referenceBasis,
        demo: Boolean(d.demo),
        suggestedFollowUps: Array.isArray(d.suggestedFollowUps) ? d.suggestedFollowUps : [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Tutor API unavailable. Start it with "npm run api" and retry.',
      );
    } finally {
      setBusy(false);
    }
  }

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleClear = () => {
    setMessages([]);
    setError('');
    setLastRequest(null);
    saveMessages(lessonId, []);
  };

  const activeTarget = componentName || lessonTitle;
  const latestBotMsg = [...messages].reverse().find((m) => m.role === 'model');

  const modeIcon = (id: TutorModeId) => {
    if (id === 'hint') return <Lightbulb size={11} />;
    if (id === 'quiz_me') return <HelpCircle size={11} />;
    if (id === 'summarize') return <ListChecks size={11} />;
    if (id === 'follow_up') return <MessageSquarePlus size={11} />;
    return <Sparkles size={11} />;
  };

  return (
    <div
      className={
        compact
          ? 'rounded-xl border border-indigo-100 bg-indigo-50/40 p-3'
          : 'ls-card p-5 sm:p-6'
      }
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`flex shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white ${
              compact ? 'h-7 w-7' : 'h-9 w-9'
            }`}
          >
            <Bot size={compact ? 15 : 19} />
          </span>
          <div className="min-w-0">
            <h2 className={`${compact ? 'text-xs' : 'text-lg'} font-extrabold text-slate-900`}>
              Context-Aware AI Tutor
            </h2>
            <p className={`truncate ${compact ? 'text-[10px]' : 'text-xs'} text-indigo-700 font-medium`}>
              {pathwayLabel} · Focus: {activeTarget}
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
            title="Clear session conversation"
          >
            <Trash2 size={11} />
            Clear
          </button>
        )}
      </div>

      {/* 8 Teaching Modes */}
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Teaching modes">
        {TUTOR_MODES.map((m) => {
          const active = selectedMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              disabled={busy}
              onClick={() => {
                setSelectedMode(m.id);
                send(`${m.label}: ${activeTarget}`, m.id);
              }}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition disabled:opacity-50 ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-indigo-200/80 bg-white text-indigo-800 hover:bg-indigo-50'
              }`}
              title={m.label}
            >
              {modeIcon(m.id)}
              {compact ? m.shortLabel : m.label}
            </button>
          );
        })}
      </div>

      {/* Conversation History */}
      {messages.length > 0 && (
        <div
          className={`mt-3 space-y-2.5 overflow-y-auto rounded-xl border border-slate-200/70 bg-white/80 p-3 ${
            compact ? 'max-h-[260px]' : 'max-h-[380px]'
          }`}
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200/80 bg-slate-50 text-slate-800'
                }`}
              >
                {m.role === 'model' && (
                  <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                    {m.modeLabel && (
                      <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-indigo-800">
                        {m.modeLabel}
                      </span>
                    )}
                    {m.demo && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-800">
                        Demo mode
                      </span>
                    )}
                  </div>
                )}

                <p className="whitespace-pre-wrap">{m.text}</p>

                {m.role === 'model' && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-1.5 text-[10px] text-slate-500">
                    <span className="truncate">{m.referenceBasis || 'Curated lesson reference'}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(m.id, m.text)}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      {copiedId === m.id ? <Check size={11} /> : <Copy size={11} />}
                      {copiedId === m.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex items-center gap-2 text-[11px] font-medium text-indigo-700">
              <span className="h-2 w-2 animate-ping rounded-full bg-indigo-500" />
              Preparing tailored explanation…
            </div>
          )}
          <div ref={endRef} />
        </div>
      )}

      {/* Suggested Follow-Ups */}
      {!busy && latestBotMsg?.suggestedFollowUps && latestBotMsg.suggestedFollowUps.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {latestBotMsg.suggestedFollowUps.slice(0, compact ? 2 : 3).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s, 'follow_up')}
              className="rounded-lg border border-dashed border-indigo-200 bg-white px-2.5 py-1 text-left text-[10px] font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              ↳ {s}
            </button>
          ))}
        </div>
      )}

      {/* Error + Retry */}
      {error && (
        <div
          role="alert"
          className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-800"
        >
          <span>{error}</span>
          {lastRequest && (
            <button
              type="button"
              onClick={() => send(lastRequest.text, lastRequest.mode)}
              className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-900 hover:bg-rose-200"
            >
              <RefreshCw size={11} />
              Retry
            </button>
          )}
        </div>
      )}

      {/* Input Form */}
      <form
        className="mt-3 flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          send(input, selectedMode);
        }}
      >
        <input
          aria-label="Ask AI tutor"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask a question about ${activeTarget}…`}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-indigo-400"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          aria-label="Send message"
        >
          <Send size={13} />
          {!compact && <span>Ask</span>}
        </button>
      </form>
    </div>
  );
}
