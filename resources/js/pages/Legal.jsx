import { ArrowRight, Check, FileText, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHero from '../components/sections/PageHero';
import Reveal from '../components/ui/Reveal';
import { legalLinks, legalPages } from '../content/legal';
import { images } from '../content/site';
import { useSite } from '../lib/site';
import { BrandText, firstBrandMention } from '../lib/brandLink';

const anchor = (heading) =>
    heading
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

/** Privacy Policy, Terms & Conditions, and Refund Policy; `policy` is a key of legalPages. */
export default function Legal({ policy }) {
    const site = useSite();
    const page = legalPages[policy];
    const sections = [...page.sections, { heading: 'Contact Us', contact: true }];
    // One internal link per page: the first body paragraph that names the brand.
    const paragraphs = [
        ...page.intro.map((text, i) => [`intro-${i}`, text]),
        ...page.sections.flatMap((section, s) => (section.paragraphs ?? []).map((text, i) => [`section-${s}-${i}`, text])),
        ['contact', page.contact],
        ...page.closing.map((text, i) => [`closing-${i}`, text]),
    ];
    const linkedKey =
        paragraphs[
            firstBrandMention(
                paragraphs.map(([, text]) => text),
                site.name,
            )
        ]?.[0];

    return (
        <>
            <PageHero
                image={images.discussion}
                eyebrow={page.effective ? `Effective date: ${page.effective}` : 'Legal'}
                title={page.title}
                accent={page.accent}
                text={page.summary}
                breadcrumbs={[{ label: `${page.title} ${page.accent}` }]}
            />

            <section className="py-12 md:py-20">
                <div className="container-site grid gap-10 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16">
                    <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
                        <nav aria-label="On this page" className="hidden rounded-2xl border bg-card p-6 lg:block">
                            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand">On this page</p>
                            <ol className="space-y-2.5">
                                {sections.map((section, index) => (
                                    <li key={section.heading}>
                                        <a
                                            href={`#${anchor(section.heading)}`}
                                            className="flex gap-3 text-sm leading-snug text-white/70 transition-colors hover:text-brand"
                                        >
                                            <span className="w-5 shrink-0 font-semibold text-white/40">{String(index + 1).padStart(2, '0')}</span>
                                            {section.heading}
                                        </a>
                                    </li>
                                ))}
                            </ol>
                        </nav>

                        <div className="rounded-2xl border bg-card p-6">
                            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-brand">Our policies</p>
                            <ul className="space-y-1">
                                {legalLinks.map((link) => {
                                    const current = link.to === page.path;

                                    return (
                                        <li key={link.to}>
                                            <Link
                                                to={link.to}
                                                aria-current={current ? 'page' : undefined}
                                                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${current ? 'bg-brand text-black' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
                                            >
                                                <FileText className="size-4 shrink-0" aria-hidden="true" />
                                                {link.label}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </aside>

                    <div className="min-w-0 space-y-6">
                        {page.intro.map((paragraph, i) => (
                            <p key={paragraph} className="text-lg leading-relaxed text-foreground/90">
                                <BrandText link={linkedKey === `intro-${i}`}>{paragraph}</BrandText>
                            </p>
                        ))}

                        {sections.map((section, index) => (
                            <Reveal key={section.heading} id={anchor(section.heading)} className="scroll-mt-28 rounded-2xl border bg-card/50 p-6 md:p-8">
                                <h2 className="mb-4 flex items-baseline gap-3 text-xl font-bold md:text-2xl">
                                    <span className="text-base font-bold text-brand">{String(index + 1).padStart(2, '0')}</span>
                                    {section.heading}
                                </h2>

                                {section.contact ? (
                                    <>
                                        <p className="leading-relaxed text-foreground/85">
                                            <BrandText link={linkedKey === 'contact'}>{page.contact}</BrandText>
                                        </p>
                                        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                                            {site.email && (
                                                <a
                                                    href={`mailto:${site.email}`}
                                                    className="inline-flex items-center gap-2 break-all font-semibold text-brand hover:text-brand-soft"
                                                >
                                                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                                                    {site.email}
                                                </a>
                                            )}
                                            <Link to="/contact" className="inline-flex items-center gap-2 font-semibold text-brand hover:text-brand-soft">
                                                Contact form <ArrowRight className="size-4" aria-hidden="true" />
                                            </Link>
                                        </div>
                                        <p className="mt-4 text-sm text-muted-foreground">
                                            Business name: {site.name} · Website:{' '}
                                            <Link to="/" className="text-brand hover:text-brand-soft">
                                                {window.location.host}
                                            </Link>
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        {section.paragraphs?.map((paragraph, i) => (
                                            <p key={paragraph} className="mb-3 leading-relaxed text-foreground/85 last:mb-0">
                                                <BrandText link={linkedKey === `section-${index}-${i}`}>{paragraph}</BrandText>
                                            </p>
                                        ))}
                                        {section.items && (
                                            <ul className="mt-4 space-y-2.5">
                                                {section.items.map((item) => (
                                                    <li key={item} className="flex items-start gap-3 leading-relaxed text-foreground/85">
                                                        <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-black">
                                                            <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                                                        </span>
                                                        {item}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                        {section.link && (
                                            <Link
                                                to={section.link.to}
                                                className="mt-4 inline-flex items-center gap-2 font-semibold text-brand hover:text-brand-soft"
                                            >
                                                {section.link.label} <ArrowRight className="size-4" aria-hidden="true" />
                                            </Link>
                                        )}
                                    </>
                                )}
                            </Reveal>
                        ))}

                        {page.closing.map((paragraph, i) => (
                            <p key={paragraph} className="leading-relaxed text-muted-foreground">
                                <BrandText link={linkedKey === `closing-${i}`}>{paragraph}</BrandText>
                            </p>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
