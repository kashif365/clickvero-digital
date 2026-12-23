import { ArrowRight, CalendarDays, Check, ChevronDown, Link2, Phone, UserRound } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ContactForm from '../components/sections/ContactForm';
import Button from '../components/ui/Button';
import SocialIcon from '../components/ui/SocialIcon';
import { ErrorState, Skeleton } from '../components/ui/States';
import { images } from '../content/site';
import { api } from '../lib/api';
import { prepareContent, useActiveSection } from '../lib/article';
import { useAsync } from '../lib/hooks';
import { formatDate, useSite } from '../lib/site';
import NotFound from './NotFound';
import { BrandText, mentionsBrand, RichHtml, useBrandHtml } from '../lib/brandLink';

const PROMISES = ['Free, no-obligation quote', 'Reply within one business day'];

const initials = (name) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join('');

/** Banner with the article title centered over a darkened photo. */
function ArticleHero({ blog, loading }) {
    return (
        <section className="relative flex min-h-[min(56vh,560px)] items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-black">
                <img src={blog?.image || images.analytics} alt="" className="absolute inset-0 size-full object-cover" fetchPriority="high" />
                <div className="absolute inset-0 bg-linear-to-b from-black/85 via-black/70 to-black/85" />
            </div>

            <div className="container-site relative z-10 pb-14 pt-36 text-center lg:pb-20 lg:pt-40">
                <nav
                    aria-label="Breadcrumb"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/75 backdrop-blur"
                >
                    <Link to="/" className="hover:text-brand">
                        Home
                    </Link>
                    <span aria-hidden="true">/</span>
                    <Link to="/blog" className="text-brand hover:text-brand-soft">
                        Blog
                    </Link>
                </nav>

                {loading ? (
                    <div className="mx-auto mt-6 max-w-3xl space-y-3">
                        <Skeleton className="mx-auto h-10 w-full" />
                        <Skeleton className="mx-auto h-10 w-2/3" />
                    </div>
                ) : (
                    <h1 className="animate-fade-up mx-auto mt-6 max-w-4xl text-3xl font-bold leading-tight text-white md:text-4xl lg:text-5xl">
                        {blog?.title}
                    </h1>
                )}

                {blog?.category && (
                    <Link
                        to={`/blog?category=${encodeURIComponent(blog.category)}`}
                        className="mt-6 inline-block rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-black hover:bg-brand-soft"
                    >
                        {blog.category}
                    </Link>
                )}
            </div>
        </section>
    );
}

function TableOfContents({ toc, active }) {
    const [open, setOpen] = useState(true);

    return (
        <nav aria-label="On this page" className="rounded-2xl border bg-card p-5 md:p-6">
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-4 text-left"
            >
                <span className="text-sm font-semibold uppercase tracking-widest text-brand">On this page</span>
                <ChevronDown className={`size-5 text-white/60 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {open && (
                <ol className="mt-4 grid gap-x-8 gap-y-1 sm:grid-cols-2">
                    {toc.map((item, index) => (
                        <li key={item.id}>
                            <a
                                href={`#${item.id}`}
                                aria-current={item.id === active ? 'location' : undefined}
                                className={`flex gap-3 rounded-md py-1.5 text-sm leading-snug transition-colors ${item.id === active ? 'font-semibold text-brand' : 'text-white/70 hover:text-white'}`}
                            >
                                <span className="w-5 shrink-0 tabular-nums text-brand/80">{String(index + 1).padStart(2, '0')}</span>
                                {/* Headings often start with their own "1." — the list already numbers them. */}
                                {item.label.replace(/^\d+[.)]\s*/, '')}
                            </a>
                        </li>
                    ))}
                </ol>
            )}
        </nav>
    );
}

function ShareLinks({ title }) {
    const [copied, setCopied] = useState(false);
    const url = typeof window === 'undefined' ? '' : window.location.href;
    const links = [
        { network: 'facebook', label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
        { network: 'twitter', label: 'X', href: `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}` },
        { network: 'linkedin', label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    ];

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard blocked: nothing to do, the address bar still has the link.
        }
    };

    const button =
        'flex size-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-brand hover:text-brand';

    return (
        <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-white/80">Share this article:</span>
            {links.map((link) => (
                <a key={link.network} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${link.label}`} className={button}>
                    <SocialIcon platform={link.network} className="size-4" />
                </a>
            ))}
            <button type="button" onClick={copy} aria-label="Copy link" className={button}>
                {copied ? <Check className="size-4 text-brand" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
            </button>
            <span role="status" className="text-xs text-brand">
                {copied ? 'Link copied' : ''}
            </span>
        </div>
    );
}

function AuthorBox({ name, siteName, linkBrand }) {
    return (
        <div className="flex flex-col gap-5 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center md:p-8">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-brand bg-brand/15 text-xl font-bold text-brand">
                {initials(name)}
            </span>
            <div>
                <p className="text-sm text-muted-foreground">Written by</p>
                <p className="text-lg font-bold">{name}</p>
                <p className="mt-2 leading-relaxed text-foreground/80">
                    Practical guides from the <BrandText link={linkBrand}>{siteName}</BrandText> team on SEO, paid ads, social media, content and websites,
                    written to help businesses grow online.
                </p>
            </div>
        </div>
    );
}

/** Sticky quote form beside the article (below it on phones and tablets). */
function QuoteCard() {
    const site = useSite();

    return (
        <div className="rounded-2xl border bg-card p-6 shadow-xl shadow-black/30">
            <h2 className="text-center text-2xl font-bold">
                Get a Free <span className="text-brand">Quote</span>
            </h2>
            <ul className="mb-5 mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-white/70">
                {PROMISES.map((promise) => (
                    <li key={promise} className="flex items-center gap-1.5">
                        <Check className="size-3.5 text-brand" strokeWidth={3} aria-hidden="true" />
                        {promise}
                    </li>
                ))}
            </ul>
            <ContactForm compact defaultSubject="Blog enquiry" submitLabel="Get My Free Quote" />
            {site.phone && (
                <a
                    href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}
                    className="mt-5 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-sm font-semibold hover:text-brand"
                >
                    <Phone className="size-4 text-brand" aria-hidden="true" />
                    Or call {site.phone}
                </a>
            )}
        </div>
    );
}

function RecentCard({ blog }) {
    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-colors hover:border-brand/60">
            <Link to={`/blog-details/${blog.slug}`} className="block aspect-[16/9] overflow-hidden bg-gray-800" tabIndex={-1} aria-hidden="true">
                {blog.image && (
                    <img src={blog.image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                )}
            </Link>
            <div className="flex flex-1 flex-col p-6">
                <h3 className="line-clamp-2 text-lg font-semibold leading-snug">
                    <Link to={`/blog-details/${blog.slug}`} className="hover:text-brand">
                        {blog.title}
                    </Link>
                </h3>
                <div className="mt-auto flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-sm">
                    <time dateTime={blog.published_at} className="text-muted-foreground">
                        {formatDate(blog.published_at)}
                    </time>
                    <Link to={`/blog-details/${blog.slug}`} className="flex items-center gap-1.5 font-semibold text-brand hover:text-brand-soft">
                        Read More
                        <ArrowRight className="size-4" aria-hidden="true" />
                        <span className="sr-only">: {blog.title}</span>
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default function BlogDetail() {
    const { slug } = useParams();
    const site = useSite();
    const [attempt, setAttempt] = useState(0);
    const { data, error, loading } = useAsync((signal) => api.blog(slug, signal), [slug, attempt]);
    const blog = data?.data;
    const related = data?.related ?? [];
    const content = useMemo(() => prepareContent(blog?.content), [blog?.content]);
    const body = useBrandHtml(content.html);
    const linkExcerpt = !body.linked && mentionsBrand(blog?.excerpt, site.name);
    const tocIds = useMemo(() => content.toc.map((item) => item.id), [content.toc]);
    const activeSection = useActiveSection(tocIds);

    if (error?.status === 404) {
        return <NotFound />;
    }

    const author = blog?.author || site.name;
    const updated = blog?.updated_at && blog.updated_at > blog.published_at ? blog.updated_at : blog?.published_at;

    return (
        <>
            <ArticleHero blog={blog} loading={loading} />

            <section className="py-12 md:py-16">
                <div className="container-site">
                    {error ? (
                        <ErrorState message={error.message} onRetry={() => setAttempt((value) => value + 1)} />
                    ) : (
                        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:gap-14">
                            <article className="min-w-0 space-y-8">
                                {loading ? (
                                    <div className="space-y-5">
                                        <Skeleton className="aspect-[16/9] w-full" />
                                        <Skeleton className="h-4 w-full" />
                                        <Skeleton className="h-4 w-full" />
                                        <Skeleton className="h-4 w-4/5" />
                                    </div>
                                ) : (
                                    <>
                                        {blog.image && (
                                            <figure className="relative">
                                                <img src={blog.image} alt={blog.title} className="aspect-[16/9] w-full rounded-2xl object-cover" />
                                                <figcaption className="absolute -bottom-4 right-4 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-black shadow-lg sm:text-sm">
                                                    Last Updated: {formatDate(updated)}
                                                </figcaption>
                                            </figure>
                                        )}

                                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-2">
                                                <UserRound className="size-4 text-brand" aria-hidden="true" />
                                                {author}
                                            </span>
                                            <time dateTime={blog.published_at} className="flex items-center gap-2">
                                                <CalendarDays className="size-4 text-brand" aria-hidden="true" />
                                                Published {formatDate(blog.published_at)}
                                            </time>
                                        </div>

                                        {blog.excerpt && (
                                            <p className="text-lg font-semibold leading-relaxed text-white">
                                                <BrandText link={linkExcerpt}>{blog.excerpt}</BrandText>
                                            </p>
                                        )}

                                        {content.toc.length > 1 && <TableOfContents toc={content.toc} active={activeSection} />}

                                        {/* Sanitized server-side (HTMLPurifier) before it is stored. */}
                                        <RichHtml className="rich-content service-content" html={body.html} />

                                        <div className="border-y border-white/10 py-6">
                                            <ShareLinks title={blog.title} />
                                        </div>

                                        <AuthorBox name={author} siteName={site.name} linkBrand={!body.linked && !linkExcerpt} />
                                    </>
                                )}
                            </article>

                            <aside className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto lg:rounded-2xl [scrollbar-width:thin]">
                                <QuoteCard />
                            </aside>
                        </div>
                    )}
                </div>
            </section>

            {related.length > 0 && (
                <section className="py-12 md:py-16">
                    <div className="container-site">
                        <div className="mb-10 text-center">
                            <p className="text-sm font-semibold uppercase tracking-widest text-brand">Keep Reading</p>
                            <h2 className="mt-2 text-3xl font-bold md:text-4xl">
                                Recent <span className="text-brand">Blogs</span>
                            </h2>
                        </div>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                            {related.slice(0, 3).map((item) => (
                                <RecentCard key={item.id} blog={item} />
                            ))}
                        </div>
                        <div className="mt-10 text-center">
                            <Button to="/blog" variant="outline">
                                View All Articles
                            </Button>
                        </div>
                    </div>
                </section>
            )}

            <section className="pb-16 md:pb-24">
                <div className="container-site">
                    <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-brand/30 bg-linear-to-r from-brand/15 to-transparent p-8 text-center md:flex-row md:p-10 md:text-left">
                        <div>
                            <h2 className="text-2xl font-bold md:text-3xl">Need a free marketing quote?</h2>
                            <p className="mt-2 text-foreground/80">
                                Get a free, no-obligation plan for your business — our team replies within one business day.
                            </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-center gap-3 sm:flex-row">
                            {site.phone && (
                                <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="flex items-center gap-2 font-semibold hover:text-brand">
                                    <Phone className="size-4 text-brand" aria-hidden="true" />
                                    {site.phone}
                                </a>
                            )}
                            <Button to="/contact">Get My Free Quote</Button>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
