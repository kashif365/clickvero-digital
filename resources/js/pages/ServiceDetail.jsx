import { ArrowRight, ArrowUpRight, Check, Mail, Phone } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ContactSection from '../components/sections/ContactSection';
import FaqSection from '../components/sections/FaqSection';
import PageHero from '../components/sections/PageHero';
import ServiceMarquee from '../components/sections/ServiceMarquee';
import WorkGallery from '../components/sections/WorkGallery';
import Button from '../components/ui/Button';
import SectionHeading from '../components/ui/SectionHeading';
import { ErrorState, Skeleton } from '../components/ui/States';
import { images, serviceMenu } from '../content/site';
import { serviceWork } from '../content/work';
import { api } from '../lib/api';
import { useAsync } from '../lib/hooks';
import { serviceIcon, useSite } from '../lib/site';
import NotFound from './NotFound';

const PROMISES = ['Free, no-obligation consultation', 'A reply within one business day', 'A clear plan before any work starts'];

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
function prepareContent(html) {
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
function useActiveSection(ids) {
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

/** Services from the same mega-menu group first, then the rest, excluding the current page. */
function relatedServices(slug, services) {
    const group = serviceMenu.flat().find((entry) => entry.items.some((item) => item.slug === slug));
    const groupSlugs = group ? group.items.map((item) => item.slug).filter((item) => item !== slug) : [];
    const bySlug = new Map(services.map((service) => [service.slug, service]));
    const inGroup = groupSlugs.map((item) => bySlug.get(item)).filter(Boolean);
    const rest = services.filter((service) => service.slug !== slug && !groupSlugs.includes(service.slug));

    return { groupTitle: group?.title, items: [...inGroup, ...rest].slice(0, 6), inGroupCount: inGroup.length };
}

function ConsultationCard({ site, serviceName }) {
    return (
        <div className="animate-fade-up rounded-2xl border border-white/15 bg-black/60 p-6 backdrop-blur-md md:p-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand">Free consultation</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Let&rsquo;s talk about {serviceName || 'your project'}</h2>
            <ul className="mt-5 space-y-3">
                {PROMISES.map((promise) => (
                    <li key={promise} className="flex items-start gap-3 text-white/85">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-black">
                            <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                        </span>
                        {promise}
                    </li>
                ))}
            </ul>
            <div className="mt-6">
                <Button to="/contact">Get a Free Quote</Button>
            </div>
            {(site.phone || site.email) && (
                <div className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm">
                    {site.phone && (
                        <a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`} className="flex items-center gap-2 text-white/80 hover:text-brand">
                            <Phone className="size-4 text-brand" aria-hidden="true" /> {site.phone}
                        </a>
                    )}
                    {site.email && (
                        <a href={`mailto:${site.email}`} className="flex items-center gap-2 break-all text-white/80 hover:text-brand">
                            <Mail className="size-4 shrink-0 text-brand" aria-hidden="true" /> {site.email}
                        </a>
                    )}
                </div>
            )}
        </div>
    );
}

export default function ServiceDetail() {
    const { slug } = useParams();
    const site = useSite();
    const [attempt, setAttempt] = useState(0);
    const { data, error, loading } = useAsync((signal) => api.service(slug, signal), [slug, attempt]);
    const service = data?.data;
    const content = useMemo(() => prepareContent(service?.description), [service?.description]);
    const tocIds = useMemo(() => content.toc.map((item) => item.id), [content.toc]);
    const activeSection = useActiveSection(tocIds);

    if (error?.status === 404) {
        return <NotFound />;
    }

    const name = service?.name ?? site.services.find((item) => item.slug === slug)?.name;
    const portfolio = serviceWork[slug];
    const related = relatedServices(slug, site.services);

    return (
        <>
            <PageHero
                image={service?.banner_image || images.campaign}
                eyebrow={name || 'Our Services'}
                title={service?.headline || name || 'Service'}
                text={service?.short_description}
                breadcrumbs={[{ label: 'Services', to: '/service' }, { label: name ?? '…' }]}
                cta={{ to: '/contact', label: 'Get a free consultation' }}
            >
                <div className="hidden lg:block">
                    <ConsultationCard site={site} serviceName={name} />
                </div>
            </PageHero>

            <ServiceMarquee />

            {portfolio && (
                <section className="pb-4 pt-12 md:pb-8 md:pt-20">
                    <div className="container-site">
                        <SectionHeading title={portfolio.title} accent={portfolio.accent} text={portfolio.text} />
                        <WorkGallery key={slug} categories={portfolio.categories} moreTo="/project" />
                    </div>
                </section>
            )}

            <section className="py-12 md:py-20">
                <div className="container-site grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14 xl:gap-20">
                    <div className="min-w-0 max-w-[820px]">
                        {error ? (
                            <ErrorState message={error.message} onRetry={() => setAttempt((value) => value + 1)} />
                        ) : loading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-8 w-2/3" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                                <Skeleton className="h-64 w-full" />
                            </div>
                        ) : service.description ? (
                            // Sanitized server-side (HTMLPurifier) before it is stored.
                            <div className="rich-content service-content" dangerouslySetInnerHTML={{ __html: content.html }} />
                        ) : (
                            <p className="leading-relaxed text-muted-foreground">{service.short_description}</p>
                        )}
                    </div>

                    <aside className="space-y-6 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:self-start lg:overflow-y-auto lg:pb-2 [scrollbar-width:thin]">
                        {content.toc.length > 1 && (
                            <nav aria-label="On this page" className="hidden rounded-2xl border bg-card p-6 lg:block">
                                <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand">On this page</p>
                                <ol className="space-y-1 border-l border-white/10">
                                    {content.toc.map((item) => {
                                        const current = item.id === activeSection;

                                        return (
                                            <li key={item.id}>
                                                <a
                                                    href={`#${item.id}`}
                                                    aria-current={current ? 'location' : undefined}
                                                    className={`-ml-px block border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors ${current ? 'border-brand font-semibold text-brand' : 'border-transparent text-white/65 hover:text-white'}`}
                                                >
                                                    {item.label}
                                                </a>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </nav>
                        )}

                        <div className="rounded-2xl border border-brand/30 bg-brand/10 p-6">
                            <h2 className="text-xl font-bold">Ready to get started?</h2>
                            <p className="mt-2 leading-relaxed text-foreground/85">
                                Tell us about your goals and we&rsquo;ll recommend the right plan — free, with no obligation.
                            </p>
                            <div className="mt-4">
                                <Button to="/contact" className="!w-full">
                                    Get a Free Quote
                                </Button>
                            </div>
                            {site.phone && (
                                <a
                                    href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}
                                    className="mt-4 flex items-center justify-center gap-2 font-semibold text-brand hover:text-brand-soft"
                                >
                                    <Phone className="size-4" aria-hidden="true" /> {site.phone}
                                </a>
                            )}
                        </div>

                        {related.inGroupCount > 0 && (
                            <div className="rounded-2xl border bg-card p-6">
                                <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand">More {related.groupTitle}</p>
                                <ul className="space-y-1">
                                    {related.items.slice(0, related.inGroupCount).map((item) => {
                                        const IconComponent = serviceIcon(item.slug);

                                        return (
                                            <li key={item.slug}>
                                                <Link
                                                    to={`/services/${item.slug}`}
                                                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 transition-colors hover:bg-white/5 hover:text-white"
                                                >
                                                    <IconComponent className="size-4 shrink-0 text-brand" aria-hidden="true" />
                                                    <span className="flex-1">{item.name}</span>
                                                    <ArrowRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </aside>
                </div>
            </section>

            <div className="container-site lg:hidden">
                <ConsultationCard site={site} serviceName={name} />
            </div>

            <FaqSection
                items={service?.faqs}
                columns={(service?.faqs?.length ?? 0) > 6}
                text={service ? `Common questions about ${service.name}.` : undefined}
            />

            {related.items.length > 0 && (
                <section className="py-12 md:py-16">
                    <div className="container-site">
                        <SectionHeading title="Related" accent="services" text="Services that work well alongside this one." />
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {related.items.map((item) => {
                                const IconComponent = serviceIcon(item.slug);

                                return (
                                    <Link
                                        key={item.slug}
                                        to={`/services/${item.slug}`}
                                        className="group flex flex-col rounded-2xl border bg-card p-6 transition-colors hover:border-brand/60"
                                    >
                                        <span className="flex items-start justify-between gap-4">
                                            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-black">
                                                <IconComponent className="size-5" aria-hidden="true" />
                                            </span>
                                            <ArrowUpRight className="size-5 text-white/30 transition-colors group-hover:text-brand" aria-hidden="true" />
                                        </span>
                                        <span className="mt-4 text-lg font-bold">{item.name}</span>
                                        {item.short_description && (
                                            <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.short_description}</span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            <ContactSection defaultSubject={service?.name} key={service?.name ?? 'pending'} />
        </>
    );
}
