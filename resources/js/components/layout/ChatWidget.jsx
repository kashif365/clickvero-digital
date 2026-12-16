import { ArrowLeft, Bot, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useSite } from '../../lib/site';
import ContactForm from '../sections/ContactForm';

const STORAGE_KEY = 'clickvora-chat';
// Only the most recent turns go to the server (it accepts at most 20).
const HISTORY_LIMIT = 19;
const MAX_LENGTH = 1500;

const SUGGESTIONS = ['What services do you offer?', 'How does your process work?', 'How much does SEO cost?', 'Can you help my Shopify store?'];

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

    const send = async (text) => {
        const content = text.trim().slice(0, MAX_LENGTH);

        if (!content || pending) {
            return;
        }

        const next = [...messages, { role: 'user', content }];
        setMessages(next);
        setInput('');
        setError('');
        setPending(true);

        try {
            // Send an odd number of turns so the history starts and ends with the visitor.
            const history = next.slice(-HISTORY_LIMIT);
            const response = await api.chat(history[0].role === 'user' ? history : history.slice(1));
            setMessages((current) => [...current, { role: 'assistant', content: response.data.reply }]);
        } catch (requestError) {
            // Take the unanswered question back out so the conversation stays in order.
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
                                {view === 'quote' ? 'We reply within one business day' : 'AI assistant · online 24/7'}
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
                                    Hi! I'm the {name} assistant. Ask me anything about our SEO, PPC, social media, web development or design services, and I'll
                                    point you in the right direction.
                                </Bubble>

                                {messages.length === 0 && (
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {SUGGESTIONS.map((suggestion) => (
                                            <button
                                                key={suggestion}
                                                type="button"
                                                onClick={() => send(suggestion)}
                                                className="rounded-full border border-brand/40 px-3 py-1.5 text-xs text-brand transition-colors hover:bg-brand hover:text-black"
                                            >
                                                {suggestion}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {messages.map((message, index) => (
                                    <Bubble key={index} role={message.role}>
                                        {message.role === 'assistant' ? <RichText text={message.content} onNavigate={() => setOpen(false)} /> : message.content}
                                    </Bubble>
                                ))}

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
                                    AI answers can be wrong. Please don't share passwords or payment details.
                                </p>
                            </div>
                        </>
                    )}
                </section>
            )}
        </>
    );
}
