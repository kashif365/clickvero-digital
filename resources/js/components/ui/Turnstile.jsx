import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptPromise;

/** Loads Cloudflare's Turnstile script once for the whole page. */
function loadTurnstile() {
    if (window.turnstile) {
        return Promise.resolve(window.turnstile);
    }

    scriptPromise ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () => resolve(window.turnstile);
        script.onerror = () => {
            scriptPromise = undefined;
            reject(new Error('Turnstile failed to load'));
        };
        document.head.appendChild(script);
    });

    return scriptPromise;
}

/**
 * Cloudflare Turnstile captcha widget. Calls `onToken` with the token once the
 * visitor passes (and with '' when it expires). Tokens are single-use, so the
 * form calls `ref.current.reset()` after each submission.
 */
const Turnstile = forwardRef(function Turnstile({ siteKey, onToken }, ref) {
    const container = useRef(null);
    const widgetId = useRef(null);
    const callback = useRef(onToken);
    callback.current = onToken;

    useImperativeHandle(ref, () => ({
        reset() {
            if (widgetId.current !== null) {
                window.turnstile?.reset(widgetId.current);
            }

            callback.current('');
        },
    }));

    useEffect(() => {
        let cancelled = false;

        loadTurnstile()
            .then((turnstile) => {
                if (cancelled || !container.current) {
                    return;
                }

                widgetId.current = turnstile.render(container.current, {
                    sitekey: siteKey,
                    theme: 'dark',
                    callback: (token) => callback.current(token),
                    'expired-callback': () => callback.current(''),
                    'error-callback': () => callback.current(''),
                });
            })
            .catch(() => {
                /* Script blocked or offline: the server rejects the submission with a clear message. */
            });

        return () => {
            cancelled = true;

            if (widgetId.current !== null) {
                window.turnstile?.remove(widgetId.current);
                widgetId.current = null;
            }
        };
    }, [siteKey]);

    return <div ref={container} className="min-h-[65px]" />;
});

export default Turnstile;
