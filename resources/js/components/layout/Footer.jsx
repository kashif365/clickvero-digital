import { ArrowRight, ChevronRight, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { legalLinks } from '../../content/legal';
import { useSite } from '../../lib/site';
import Logo from '../ui/Logo';

const USEFUL_LINKS = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About Us' },
    { to: '/service', label: 'All Services' },
    { to: '/project', label: 'Portfolio' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact Us' },
    ...legalLinks.map((link) => (link.to === '/refund-policy' ? { ...link, label: 'Refund & Return Policy' } : link)),
];

/** How many services the footer lists before linking to the full list. */
const SERVICE_LIMIT = 11;

/** Social links are stored by the admin as either a plain list of URLs or a platform → URL map. */
function socialEntries(links) {
    return Object.entries(links ?? {})
        .map(([key, value]) => ({ label: Number.isNaN(Number(key)) ? key : hostLabel(value), url: value }))
        .filter((entry) => typeof entry.url === 'string' && /^https?:\/\//.test(entry.url));
}

function hostLabel(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, '').split('.')[0];
    } catch {
        return 'link';
    }
}

function Heading({ children }) {
    return <h3 className="mb-5 text-xl font-bold tracking-tight text-white">{children}</h3>;
}

/** A link with the small accent arrow box used in the footer lists. */
function ArrowLink({ to, children }) {
    return (
        <li>
            <Link to={to} className="group flex items-start gap-2.5 text-[15px] leading-snug text-white/70 transition-colors hover:text-brand">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-brand text-black transition-transform group-hover:translate-x-0.5">
                    <ChevronRight className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
                {children}
            </Link>
        </li>
    );
}

export default function Footer() {
    const site = useSite();
    const socials = socialEntries(site.social_links);
    const services = site.services.slice(0, SERVICE_LIMIT);

    return (
        <footer className="w-full border-t border-white/10 bg-[#0d0d0d] text-white">
            {/* "We're ready!" call to action */}
            <div className="container-site flex flex-col items-center gap-5 border-b border-white/10 py-12 text-center md:py-14">
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                    We&rsquo;re <span className="text-brand">ready!</span>
                </h2>
                <p className="max-w-xl leading-relaxed text-white/70">
                    Tell us about your goals and we&rsquo;ll follow up within one business day with a plan that fits your business.
                </p>
                <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-full border-2 border-brand px-7 py-2.5 font-semibold text-brand transition-colors hover:bg-brand hover:text-black"
                >
                    Get a Quote <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </div>

            <div className="container-site grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 md:py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12">
                <div>
                    <Logo />
                    <p className="mt-5 max-w-sm leading-relaxed text-white/70">
                        {site.name} is a creative digital marketing agency helping startups, small businesses, and brands grow online with
                        SEO, PPC, social media, content, design, and web development.
                    </p>
                    <ul className="mt-6 space-y-3 text-[15px]">
                        {site.phone && (
                            <li>
                                <a
                                    href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}
                                    className="flex items-center gap-2.5 text-lg font-semibold text-brand transition-colors hover:text-brand-soft"
                                >
                                    <Phone className="size-5 shrink-0" aria-hidden="true" />
                                    Call Now: {site.phone}
                                </a>
                            </li>
                        )}
                        {site.email && (
                            <li>
                                <a href={`mailto:${site.email}`} className="flex items-center gap-2.5 break-all text-white/70 transition-colors hover:text-brand">
                                    <Mail className="size-4 shrink-0 text-brand" aria-hidden="true" />
                                    {site.email}
                                </a>
                            </li>
                        )}
                        {site.address && (
                            <li className="flex items-start gap-2.5 leading-relaxed text-white/70">
                                <MapPin className="mt-1 size-4 shrink-0 text-brand" aria-hidden="true" />
                                {site.address}
                            </li>
                        )}
                    </ul>
                </div>

                <div>
                    <Heading>Our Services</Heading>
                    <ul className="space-y-3">
                        {services.map((service) => (
                            <ArrowLink key={service.slug} to={`/services/${service.slug}`}>
                                {service.name}
                            </ArrowLink>
                        ))}
                        {site.services.length > SERVICE_LIMIT && <ArrowLink to="/service">View all services</ArrowLink>}
                    </ul>
                </div>

                <div>
                    <Heading>Useful Links</Heading>
                    <ul className="space-y-3">
                        {USEFUL_LINKS.map((link) => (
                            <ArrowLink key={link.to} to={link.to}>
                                {link.label}
                            </ArrowLink>
                        ))}
                    </ul>
                </div>

                <div>
                    <Heading>Get in Touch</Heading>
                    <p className="leading-relaxed text-white/70">
                        Have a project in mind? Send us the details and a real person will reply within one business day.
                    </p>
                    <Link
                        to="/contact"
                        className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand px-5 py-2.5 font-semibold text-black transition-colors hover:bg-brand-soft"
                    >
                        Free Consultation <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    {socials.length > 0 && (
                        <>
                            <p className="mb-3 mt-7 text-sm font-semibold uppercase tracking-widest text-white/50">Follow us</p>
                            <div className="flex flex-wrap gap-3">
                                {socials.map((social) => (
                                    <a
                                        key={social.url}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        title={social.label}
                                        className="flex size-10 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-brand hover:bg-brand hover:text-black"
                                    >
                                        <Globe className="size-4" aria-hidden="true" />
                                    </a>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>

            <div className="border-t border-white/10">
                <p className="container-site py-6 text-center text-sm text-white/60">
                    © {new Date().getFullYear()} — {site.name} || All Rights Reserved.
                </p>
            </div>
        </footer>
    );
}
