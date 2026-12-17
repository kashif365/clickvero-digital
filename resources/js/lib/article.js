import { useEffect, useState } from 'react';

/** Helpers shared by the long-form pages (service pages and blog articles). */

const anchor = (text) =>
    text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

/**
 * Prepares the admin-authored description for display:
 * - paragraphs that contain nothing but a single link are flagged so CSS can
 *   render them as call-to-action buttons (CSS alone can't tell a lone link from
 *   one inside a sentence, and the sanitizer strips any class authors add);
 * - every <h2> gets an id, and the list of them becomes the "On this page" menu.
 */
export function prepareContent(html) {
    if (!html || typeof DOMParser === 'undefined') {
        return { html, toc: [] };
    }

    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');

    doc.querySelectorAll('p').forEach((paragraph) => {
        const links = paragraph.querySelectorAll('a');

        if (links.length === 1 && paragraph.textContent.trim() === links[0].textContent.trim()) {
            paragraph.classList.add('cta');
        }
    });

    const used = new Set();
    const toc = [...doc.querySelectorAll('h2')].map((heading) => {
        const label = heading.textContent.trim();
        let id = anchor(label) || 'section';

        while (used.has(id)) {
            id = `${id}-2`;
        }

        used.add(id);
        heading.id = id;

        return { id, label };
    });

    return { html: doc.body.firstElementChild.innerHTML, toc };
}

/** Highlights the "On this page" entry for the section currently being read. */
export function useActiveSection(ids) {
    const [active, setActive] = useState(null);

    useEffect(() => {
        if (ids.length === 0 || !('IntersectionObserver' in window)) {
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

                if (visible[0]) {
                    setActive(visible[0].target.id);
                }
            },
            { rootMargin: '-110px 0px -65% 0px' },
        );

        ids.forEach((id) => {
            const element = document.getElementById(id);

            if (element) {
                observer.observe(element);
            }
        });

        return () => observer.disconnect();
    }, [ids]);

    return active;
}
