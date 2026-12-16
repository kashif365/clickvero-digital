import { ChevronDown, CircleCheck } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { api } from '../../lib/api';
import { useSite } from '../../lib/site';
import Button from '../ui/Button';
import Turnstile from '../ui/Turnstile';

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// 10-digit US (NANP) number: area code and exchange can't start with 0 or 1. Mirrors StoreQuoteRequest.
const US_PHONE_PATTERN = /^[2-9]\d{2}[2-9]\d{6}$/;

/** Up to ten digits, dropping a leading US country code ("1") when pasted as +1 555 234 5678. */
function phoneDigits(value) {
    const digits = value.replace(/\D/g, '');

    return (digits.length > 10 && digits.startsWith('1') ? digits.slice(1) : digits).slice(0, 10);
}

/** Formats digits progressively as the visitor types: 555 → (555) → (555) 234 → (555) 234-5678. */
function formatUsPhone(value) {
    const digits = phoneDigits(value);

    if (digits.length < 4) {
        return digits;
    }

    if (digits.length < 7) {
        return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    }

    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

const FIELD =
    'w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 text-white placeholder:text-white/40 transition-[border-color,box-shadow] focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25 aria-[invalid=true]:border-red-400';

/** Mirrors the server's rules (StoreQuoteRequest) for instant feedback; the server remains the source of truth. */
function validate(values) {
    const errors = {};

    if (!values.name.trim()) {
        errors.name = 'Please enter your name.';
    }

    if (!values.email.trim()) {
        errors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(values.email.trim())) {
        errors.email = 'Please enter a valid email address.';
    }

    if (!values.phone.trim()) {
        errors.phone = 'Please enter your phone number.';
    } else if (!US_PHONE_PATTERN.test(phoneDigits(values.phone))) {
        errors.phone = 'Please enter a valid 10-digit US phone number.';
    }

    if (!values.message.trim()) {
        errors.message = 'Please tell us a little about your project.';
    } else if (values.message.length > 5000) {
        errors.message = 'Please keep your message under 5,000 characters.';
    }

    return errors;
}

function Field({ id, label, error, required = false, children }) {
    return (
        <div>
            <label htmlFor={id} className="mb-2 block text-sm font-medium">
                {label} {required && <span className="text-brand">*</span>}
            </label>
            {children}
            {error && (
                <p id={`${id}-error`} className="mt-1.5 text-sm text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

/**
 * Quote / contact form posting to POST /api/v1/quotes. `defaultSubject`
 * preselects a service (used on service pages).
 */
const MESSAGE_LIMIT = 5000;

function withContext(message, context) {
    if (!context) {
        return message;
    }

    const combined = `${message}\n\n--- From the website chat ---\n${context}`;

    return combined.length > MESSAGE_LIMIT ? `${combined.slice(0, MESSAGE_LIMIT - 1)}…` : combined;
}

/**
 * `compact` keeps every field in one column (for narrow spots like the chat
 * window). `context` is extra text appended to the message, such as the
 * visitor's chat questions, so the team sees what they asked.
 */
export default function ContactForm({ defaultSubject = '', submitLabel = 'Send Message', compact = false, context = '' }) {
    const { services, captcha_site_key: captchaSiteKey } = useSite();
    const uid = useId();
    const [values, setValues] = useState({ ...EMPTY, subject: defaultSubject });
    const [errors, setErrors] = useState({});
    const [status, setStatus] = useState({ state: 'idle', message: '' });
    const [captchaToken, setCaptchaToken] = useState('');
    const captcha = useRef(null);
    // Honeypot: hidden from people; bots that fill every field reveal themselves.
    const [honeypot, setHoneypot] = useState('');

    const id = (name) => `${uid}-${name}`;

    const bind = (name, format = (value) => value) => ({
        id: id(name),
        name,
        value: values[name],
        'aria-invalid': Boolean(errors[name]),
        'aria-describedby': errors[name] ? `${id(name)}-error` : undefined,
        onChange: (event) => {
            setValues((current) => ({
                ...current,
                [name]: format(event.target.value),
            }));
            setErrors((current) => ({ ...current, [name]: undefined }));
        },
    });

    const onSubmit = async (event) => {
        event.preventDefault();

        const clientErrors = validate(values);

        if (captchaSiteKey && !captchaToken) {
            clientErrors.captcha_token = 'Please complete the security check.';
        }

        if (Object.keys(clientErrors).length > 0) {
            setErrors(clientErrors);
            setStatus({ state: 'idle', message: '' });
            document.getElementById(id(Object.keys(clientErrors)[0]))?.focus();

            return;
        }

        setStatus({ state: 'submitting', message: '' });

        try {
            const response = await api.createQuote({
                name: values.name.trim(),
                email: values.email.trim(),
                phone: phoneDigits(values.phone),
                subject: values.subject || null,
                message: withContext(values.message.trim(), context),
                captcha_token: captchaToken || null,
                company_website: honeypot,
            });

            setValues({ ...EMPTY, subject: defaultSubject });
            setErrors({});
            setStatus({ state: 'success', message: response.message });
        } catch (error) {
            // Laravel returns { errors: { field: [messages] } } on HTTP 422.
            setErrors(Object.fromEntries(Object.entries(error.errors ?? {}).map(([field, messages]) => [field, messages[0]])));
            setStatus({
                state: 'error',
                message: error.status === 422 ? 'Please fix the highlighted fields and try again.' : error.message,
            });
        } finally {
            // Each captcha token can be used once, so get a fresh one for the next attempt.
            captcha.current?.reset();
        }
    };

    return (
        <form onSubmit={onSubmit} noValidate className="relative space-y-5">
            <div className={compact ? 'grid gap-4' : 'grid gap-5 sm:grid-cols-2'}>
                <Field id={id('name')} label="Your Name" error={errors.name} required>
                    <input type="text" autoComplete="name" maxLength={255} placeholder="Jane Doe" className={FIELD} {...bind('name')} />
                </Field>
                <Field id={id('email')} label="Your Email" error={errors.email} required>
                    <input type="email" autoComplete="email" maxLength={255} placeholder="jane@company.com" className={FIELD} {...bind('email')} />
                </Field>
            </div>

            <div className={compact ? 'grid gap-4' : 'grid gap-5 sm:grid-cols-2'}>
                <Field id={id('phone')} label="Phone Number (US)" error={errors.phone} required>
                    <input
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={14}
                        placeholder="(555) 234-5678"
                        className={FIELD}
                        {...bind('phone', formatUsPhone)}
                    />
                </Field>

                <Field id={id('subject')} label="Service" error={errors.subject}>
                    <div className="relative">
                        <select className={`${FIELD} appearance-none pr-11`} {...bind('subject')}>
                            <option value="">Select a service</option>
                            {services.map((service) => (
                                <option key={service.slug} value={service.name}>
                                    {service.name}
                                </option>
                            ))}
                            <option value="Other">Something else</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-brand" aria-hidden="true" />
                    </div>
                </Field>
            </div>

            <Field id={id('message')} label="Project Details" error={errors.message} required>
                <textarea rows={5} maxLength={5000} placeholder="Tell us about your goals, timeline, and budget." className={FIELD} {...bind('message')} />
            </Field>

            {/* Off-screen honeypot field: real visitors never see or reach it. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor={id('company_website')}>Company website</label>
                <input
                    type="text"
                    id={id('company_website')}
                    name="company_website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(event) => setHoneypot(event.target.value)}
                />
            </div>

            {captchaSiteKey && (
                <div>
                    <Turnstile
                        ref={captcha}
                        siteKey={captchaSiteKey}
                        onToken={(token) => {
                            setCaptchaToken(token);
                            setErrors((current) => ({
                                ...current,
                                captcha_token: undefined,
                            }));
                        }}
                    />
                    {errors.captcha_token && (
                        <p id={`${id('captcha_token')}-error`} className="mt-1.5 text-sm text-red-400">
                            {errors.captcha_token}
                        </p>
                    )}
                </div>
            )}

            <div aria-live="polite">
                {status.state === 'success' && (
                    <p className="flex items-start gap-2 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
                        <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        {status.message}
                    </p>
                )}
                {status.state === 'error' && (
                    <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {status.message}
                    </p>
                )}
            </div>

            <Button type="submit" loading={status.state === 'submitting'}>
                {status.state === 'submitting' ? 'Sending…' : submitLabel}
            </Button>
        </form>
    );
}
