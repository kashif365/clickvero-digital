import { ArrowLeft, ArrowRight, Bot, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { buildIndex, findAnswer } from '../../lib/chatMatcher';
import { useSite } from '../../lib/site';
import ContactForm from '../sections/ContactForm';

const STORAGE_KEY = 'clickvora-chat-v2';
const MAX_LENGTH = 500;

/** Topics offered before the visitor types anything, by knowledge entry id. */
const STARTERS = ['services', 'pricing', 'process', 'portfolio', 'get-started'];
const STARTER_LABELS = [
    { id: 'services', label: 'What services do you offer?' },
    { id: 'pricing', label: 'How much does it cost?' },
    { id: 'process', label: 'How does your process work?' },
    { id: 'portfolio', label: 'Can I see your work?' },
    { id: 'get-started', label: 'Talk to the team' },
];

function loadMessages() {
    try {
        const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));

        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

// Internal paths the assistant mentions (e.g. /services/seo-services) become links.
const PATH_PATTERN = /(\/(?:services|about|portfolio|blog|contact|privacy-policy|terms-and-conditions|refund-policy)(?:\/[a-z0-9-]+)?)/g;

function RichText({ text, onNavigate }) {
    return text.split('\n').map((line, lineIndex) => (
        <Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            {line.split(PATH_PATTERN).map((part, index) =>
                index % 2 === 1 ? (
                    <Link key={index} to={part} onClick={onNavigate} className="font-medium text-brand underline underline-offset-2 hover:text-brand-soft">
                        {part}
                    </Link>
                ) : (
                    <Fragment key={index}>{part}</Fragment>
                ),
            )}
        </Fragment>
    ));
}

function Bubble({ role, children }) {
    const mine = role === 'user';

    return (
        <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
            <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    mine ? 'rounded-br-sm bg-brand text-black' : 'rounded-bl-sm bg-white/[0.07] text-white/90'
                }`}
            >
                {children}
            </div>
        </div>
    );
}

export default function ChatWidget() {
    const { name } = useSite();
    const [open, setOpen] = useState(false);
    const [view, setView] = useState('chat');
    const [messages, setMessages] = useState(loadMessages);
    const [input, setInput] = useState('');
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const listRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }, [messages]);

    useEffect(() => {
        listRef.current?.scrollTo({
            top: listRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }, [messages, pending, open, view]);

    useEffect(() => {
        if (open && view === 'chat') {
            inputRef.current?.focus();
        }
    }, [open, view]);

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const onKey = (event) => event.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    // The answers are fetched once, the first time the chat opens.
    const knowledge = useRef(null);

    const loadKnowledge = () => {
        knowledge.current ??= api
            .chatKnowledge()
            .then((response) => {
                const entries = response.data.entries;

                return { entries, byId: new Map(entries.map((entry) => [entry.id, entry])), index: buildIndex(entries) };
            })
            .catch((requestError) => {
                knowledge.current = null;
                throw requestError;
            });

        return knowledge.current;
    };

    useEffect(() => {
        if (open) {
            loadKnowledge().catch(() => {});
        }
    }, [open]);

    const replyFor = ({ byId, index }, text, entryId) => {
        const suggestions = (list) => list.filter(Boolean).map((entry) => ({ id: entry.id, label: entry.title ?? entry.question }));
        const starters = () => suggestions(STARTERS.map((id) => byId.get(id)));

        if (entryId) {
            const entry = byId.get(entryId);
            const related = entry.related ? entry.related.map((id) => byId.get(id)) : findAnswer(index, entry.question).related;

            return {
                role: 'assistant',
                content: entry.answer,
                link: entry.link,
                action: entry.action,
                suggestions: suggestions(related.filter((item) => item?.id !== entry.id)),
            };
        }

        const result = findAnswer(index, text);

        if (result.kind === 'greeting') {
            return { role: 'assistant', content: `Hello! 👋 What can I help you with today? Pick a topic or type your question.`, suggestions: starters() };
        }

        if (result.kind === 'thanks') {
            return { role: 'assistant', content: "You're welcome! Is there anything else you'd like to know?", suggestions: starters().slice(0, 3) };
        }

        if (result.kind === 'bye') {
            return {
                role: 'assistant',
                content: "Thanks for stopping by! If you need anything later, I'm right here — or request a free quote and our team will be in touch.",
                action: 'quote',
            };
        }

        if (result.kind === 'answer') {
            const { entry } = result;
            const related = entry.related ? entry.related.map((id) => byId.get(id)) : result.related;

            return {
                role: 'assistant',
                content: entry.answer,
                link: entry.link,
                action: entry.action,
                suggestions: suggestions(related.filter((item) => item?.id !== entry.id)),
            };
        }

        return {
            role: 'assistant',
            content:
                "I'm not sure I have an answer for that one. Try one of these topics, or request a free quote and a real person from our team will answer you personally.",
            action: 'quote',
            suggestions: suggestions(result.related).length ? suggestions(result.related) : starters(),
        };
    };

    const send = async (text, entryId = null) => {
        const content = text.trim().slice(0, MAX_LENGTH);

        if (!content || pending) {
            return;
        }

        setMessages((current) => [...current, { role: 'user', content }]);
        setInput('');
        setError('');
        setPending(true);

        try {
            const [data] = await Promise.all([loadKnowledge(), new Promise((resolve) => setTimeout(resolve, 450))]);
            setMessages((current) => [...current, replyFor(data, content, entryId)]);
        } catch (requestError) {
            setMessages((current) => current.slice(0, -1));
            setInput(content);
            setError(requestError.message);
        } finally {
            setPending(false);
        }
    };

    const reset = () => {
        setMessages([]);
        setError('');
        setView('chat');
    };

    // The visitor's own questions, so the team sees what they asked about.
    const context = messages
        .filter((message) => message.role === 'user')
        .map((message) => `- ${message.content}`)
        .join('\n');

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen((current) => !current)}
                aria-expanded={open}
                aria-controls="chat-assistant"
                aria-label={open ? 'Close chat' : 'Chat with us'}
                className="fixed bottom-6 left-4 z-50 flex size-14 items-center justify-center rounded-full bg-brand text-black shadow-xl shadow-black/40 transition-transform hover:scale-110"
            >
                {open ? <X className="size-6" aria-hidden="true" /> : <MessageCircle className="size-6" aria-hidden="true" />}
                {!open && messages.length === 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex size-3.5">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-70" />
                        <span className="relative inline-flex size-3.5 rounded-full border-2 border-brand bg-white" />
                    </span>
                )}
            </button>

            {open && (
                <section
                    id="chat-assistant"
                    role="dialog"
                    aria-label={`${name} assistant`}
                    className="animate-fade-in fixed inset-x-3 bottom-24 top-20 z-50 flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-card shadow-2xl shadow-black/60 sm:inset-x-auto sm:left-4 sm:top-auto sm:h-[min(600px,calc(100dvh-8rem))] sm:w-[390px]"
                >
                    <header className="flex items-center gap-3 border-b border-white/10 bg-black/40 px-4 py-3">
                        {view === 'quote' ? (
                            <button
                                type="button"
                                onClick={() => setView('chat')}
                                aria-label="Back to chat"
                                className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
                            >
                                <ArrowLeft className="size-5" aria-hidden="true" />
                            </button>
                        ) : (
                            <span className="flex size-9 items-center justify-center rounded-full bg-brand text-black">
                                <Bot className="size-5" aria-hidden="true" />
                            </span>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-white">{view === 'quote' ? 'Get a free quote' : `${name} Assistant`}</p>
                            <p className="flex items-center gap-1.5 text-xs text-white/55">
                                <span className="size-1.5 rounded-full bg-green-400" aria-hidden="true" />
                                {view === 'quote' ? 'We reply within one business day' : 'Instant answers · 24/7'}
                            </p>
                        </div>
                        {view === 'chat' && messages.length > 0 && (
                            <button
                                type="button"
                                onClick={reset}
                                aria-label="Start a new chat"
                                title="Start a new chat"
                                className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                            >
                                <RotateCcw className="size-4" aria-hidden="true" />
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close chat"
                            className="rounded-full p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                        >
                            <X className="size-5" aria-hidden="true" />
                        </button>
                    </header>

                    {view === 'quote' ? (
                        <div className="flex-1 overflow-y-auto p-4">
                            <p className="mb-4 text-sm text-white/65">Leave your details and our team will send you a free, no-obligation quote.</p>
                            <ContactForm compact defaultSubject="Chat assistant enquiry" submitLabel="Send My Request" context={context} />
                        </div>
                    ) : (
                        <>
                            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
                                <Bubble role="assistant">
                                    Hi! I'm the {name} assistant. Pick a topic below or type a question about our SEO, PPC, social media, web or design
                                    services.
                                </Bubble>

                                {messages.length === 0 && (
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {STARTER_LABELS.map((starter) => (
                                            <button
                                                key={starter.id}
                                                type="button"
                                                onClick={() => send(starter.label, starter.id)}
                                                className="rounded-full border border-brand/40 px-3 py-1.5 text-left text-xs text-brand transition-colors hover:bg-brand hover:text-black"
                                            >
                                                {starter.label}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {messages.map((message, index) => {
                                    const latest = index === messages.length - 1;

                                    return (
                                        <div key={index} className="space-y-2">
                                            <Bubble role={message.role}>
                                                {message.role === 'assistant' ? (
                                                    <RichText text={message.content} onNavigate={() => setOpen(false)} />
                                                ) : (
                                                    message.content
                                                )}
                                            </Bubble>
                                            {message.role === 'assistant' && (message.link || message.action === 'quote') && (
                                                <div className="flex flex-wrap gap-2">
                                                    {message.link && (
                                                        <Link
                                                            to={message.link.to}
                                                            onClick={() => setOpen(false)}
                                                            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand hover:text-black"
                                                        >
                                                            {message.link.label}
                                                            <ArrowRight className="size-3.5" aria-hidden="true" />
                                                        </Link>
                                                    )}
                                                    {message.action === 'quote' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setView('quote')}
                                                            className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-brand-soft"
                                                        >
                                                            Get a free quote
                                                            <ArrowRight className="size-3.5" aria-hidden="true" />
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                            {latest && message.suggestions?.length > 0 && (
                                                <div className="pt-1">
                                                    <p className="mb-1.5 text-[11px] uppercase tracking-wider text-white/40">You might also ask</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {message.suggestions.map((suggestion) => (
                                                            <button
                                                                key={suggestion.id}
                                                                type="button"
                                                                onClick={() => send(suggestion.label, suggestion.id)}
                                                                className="rounded-full border border-brand/40 px-3 py-1.5 text-left text-xs text-brand transition-colors hover:bg-brand hover:text-black"
                                                            >
                                                                {suggestion.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                                {pending && (
                                    <div className="flex justify-start" aria-label="Assistant is typing">
                                        <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-white/[0.07] px-4 py-3.5">
                                            {[0, 150, 300].map((delay) => (
                                                <span
                                                    key={delay}
                                                    className="size-1.5 animate-bounce rounded-full bg-white/60"
                                                    style={{
                                                        animationDelay: `${delay}ms`,
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {error && (
                                    <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                                        {error}
                                    </p>
                                )}
                            </div>

                            <div className="border-t border-white/10 bg-black/30 p-3">
                                <button
                                    type="button"
                                    onClick={() => setView('quote')}
                                    className="mb-3 w-full rounded-full bg-brand px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-brand-soft"
                                >
                                    Get a free quote
                                </button>
                                <form
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        send(input);
                                    }}
                                    className="flex items-end gap-2"
                                >
                                    <label htmlFor="chat-input" className="sr-only">
                                        Type your question
                                    </label>
                                    <textarea
                                        id="chat-input"
                                        ref={inputRef}
                                        rows={1}
                                        value={input}
                                        maxLength={MAX_LENGTH}
                                        onChange={(event) => setInput(event.target.value)}
                                        onKeyDown={(event) => {
                                            if (event.key === 'Enter' && !event.shiftKey) {
                                                event.preventDefault();
                                                send(input);
                                            }
                                        }}
                                        placeholder="Type your question…"
                                        className="max-h-28 min-h-[42px] flex-1 resize-none rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-brand focus:outline-none"
                                    />
                                    <button
                                        type="submit"
                                        disabled={pending || !input.trim()}
                                        aria-label="Send"
                                        className="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-brand text-black transition-opacity disabled:opacity-40"
                                    >
                                        <Send className="size-4" aria-hidden="true" />
                                    </button>
                                </form>
                                <p className="mt-2 text-center text-[11px] text-white/40">
                                    Automated answers from our site. For anything specific, request a free quote.
                                </p>
                            </div>
                        </>
                    )}
                </section>
            )}
        </>
    );
}
