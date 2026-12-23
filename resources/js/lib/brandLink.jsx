import { createContext, Fragment, useContext, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSite } from './site';

/*
 | Internal linking: every mention of the brand name in body copy links to the
 | home page. Headings, buttons, existing links and the home page hero are
 | left as plain text.
 */

const BrandLinkContext = createContext(true);

/** Turns brand links off for everything inside (e.g. the home page hero). */
export function NoBrandLinks({ children }) {
    return <BrandLinkContext.Provider value={false}>{children}</BrandLinkContext.Provider>;
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function useBrandPattern() {
    const { name } = useSite();
    return useMemo(() => (name ? { name, split: new RegExp(`(${escapeRegExp(name)})`) } : null), [name]);
}

/** Plain text with each brand mention rendered as a link to "/". Non-string children pass through. */
export function BrandText({ children }) {
    const enabled = useContext(BrandLinkContext);
    const pattern = useBrandPattern();

    if (!enabled || !pattern || typeof children !== 'string' || !children.includes(pattern.name)) {
        return children ?? null;
    }

    return children.split(pattern.split).map((part, index) =>
        index % 2 === 1 ? (
            <Link key={index} to="/" className="brand-link">
                {part}
            </Link>
        ) : (
            <Fragment key={index}>{part}</Fragment>
        ),
    );
}

const SKIP_TAGS = new Set(['A', 'BUTTON', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SCRIPT', 'STYLE', 'CODE', 'PRE']);

/** Adds brand links to an HTML string, skipping text inside links, headings and buttons. */
export function linkBrandInHtml(html, name) {
    if (!html || !name || !html.includes(name) || typeof DOMParser === 'undefined') {
        return html;
    }

    const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const targets = [];

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.nodeValue.includes(name)) continue;
        let skip = false;
        for (let parent = node.parentElement; parent && parent !== doc.body; parent = parent.parentElement) {
            if (SKIP_TAGS.has(parent.tagName)) {
                skip = true;
                break;
            }
        }
        if (!skip) targets.push(node);
    }

    for (const node of targets) {
        const fragment = doc.createDocumentFragment();
        node.nodeValue.split(name).forEach((part, index) => {
            if (index > 0) {
                const link = doc.createElement('a');
                link.href = '/';
                link.className = 'brand-link';
                link.textContent = name;
                fragment.appendChild(link);
            }
            if (part) fragment.appendChild(doc.createTextNode(part));
        });
        node.replaceWith(fragment);
    }

    return doc.body.innerHTML;
}

/**
 * Renders sanitized HTML with brand links added; clicking one navigates
 * inside the single-page app instead of reloading the page.
 */
export function RichHtml({ html, className = 'rich-content' }) {
    const { name } = useSite();
    const enabled = useContext(BrandLinkContext);
    const navigate = useNavigate();
    const output = useMemo(() => (enabled ? linkBrandInHtml(html, name) : html), [html, name, enabled]);

    const onClick = (event) => {
        const anchor = event.target.closest?.('a.brand-link');
        if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate('/');
    };

    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    return <div className={className} onClick={onClick} dangerouslySetInnerHTML={{ __html: output }} />;
}
