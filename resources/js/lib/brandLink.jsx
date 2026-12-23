import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSite } from './site';

/*
 | Internal linking: each page (except the home page) links ONE mention of the
 | brand name in its body content to the home page. Nothing is linked unless a
 | page opts in with `link`, so heroes, headers, footers and shared sections
 | stay plain text. Headings, buttons and existing links are never linked.
 */

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** True when a plain string mentions the brand name. */
export const mentionsBrand = (text, name) => Boolean(name && typeof text === 'string' && text.includes(name));

/** Index of the first string in `texts` that mentions the brand, or -1. */
export const firstBrandMention = (texts, name) => texts.findIndex((text) => mentionsBrand(text, name));

/** Plain text; with `link`, the first brand mention becomes a link to "/". */
export function BrandText({ children, link = false }) {
    const { name } = useSite();

    if (!link || !mentionsBrand(children, name)) {
        return children ?? null;
    }

    const [before, ...rest] = children.split(new RegExp(escapeRegExp(name)));

    return (
        <>
            {before}
            <Link to="/" className="brand-link">
                {name}
            </Link>
            {rest.join(name)}
        </>
    );
}

const SKIP_TAGS = new Set(['A', 'BUTTON', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SCRIPT', 'STYLE', 'CODE', 'PRE']);

/**
 * Links the first brand mention in an HTML string that sits outside links,
 * headings and buttons. Returns the new HTML and whether a link was added.
 */
export function linkBrandInHtml(html, name) {
    if (!html || !name || !html.includes(name) || typeof DOMParser === 'undefined') {
        return { html, linked: false };
    }

    const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const at = node.nodeValue.indexOf(name);
        if (at === -1) continue;

        let skip = false;
        for (let parent = node.parentElement; parent && parent !== doc.body; parent = parent.parentElement) {
            if (SKIP_TAGS.has(parent.tagName)) {
                skip = true;
                break;
            }
        }
        if (skip) continue;

        const link = doc.createElement('a');
        link.href = '/';
        link.className = 'brand-link';
        link.textContent = name;

        const fragment = doc.createDocumentFragment();
        if (at > 0) fragment.appendChild(doc.createTextNode(node.nodeValue.slice(0, at)));
        fragment.appendChild(link);
        const after = node.nodeValue.slice(at + name.length);
        if (after) fragment.appendChild(doc.createTextNode(after));
        node.replaceWith(fragment);

        return { html: doc.body.innerHTML, linked: true };
    }

    return { html, linked: false };
}

/** Memoised `linkBrandInHtml` for the current site name. */
export function useBrandHtml(html, link = true) {
    const { name } = useSite();
    return useMemo(() => (link ? linkBrandInHtml(html, name) : { html, linked: false }), [html, name, link]);
}

/**
 * Renders sanitized HTML. Pass the result of `useBrandHtml` as `html` to
 * include its brand link; clicking it navigates inside the app instead of
 * reloading the page.
 */
export function RichHtml({ html, className = 'rich-content' }) {
    const navigate = useNavigate();

    const onClick = (event) => {
        const anchor = event.target.closest?.('a.brand-link');
        if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate('/');
    };

    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    return <div className={className} onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />;
}
