import { ArrowRight, ChevronDown, Mail, Menu, Phone, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useScrolled } from '../../lib/hooks';
import { serviceMenu } from '../../content/site';
import { useSite } from '../../lib/site';
import Button from '../ui/Button';
import Logo from '../ui/Logo';
import SocialIcon, { socialEntries } from '../ui/SocialIcon';

/** Primary links shown around the Services mega menu, in header order. */
const LINKS_BEFORE = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
];
const LINKS_AFTER = [
    { to: '/project', label: 'Portfolio' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact' },
];

/**
 * Resolves the mega menu config against the published services: unpublished
 * items are hidden, empty groups and columns are dropped, and any published
 * service the config doesn't mention is listed under "More Services".
 */
function buildServiceMenu(services) {
    const published = new Set(services.map((service) => service.slug));
    const listed = new Set(serviceMenu.flat().flatMap((group) => group.items.map((item) => item.slug)));

    const columns = serviceMenu
        .map((column) =>
            column
                .map((group) => ({ ...group, items: group.items.filter((item) => published.has(item.slug)) }))
                .filter((group) => group.items.length > 0),
        )
        .filter((column) => column.length > 0);

    const extra = services.filter((service) => !listed.has(service.slug)).map((service) => ({ label: service.name, slug: service.slug }));

    if (extra.length > 0) {
        if (columns.length === 0) {
            columns.push([]);
        }

        columns[columns.length - 1].push({ title: 'More Services', items: extra });
    }

    return columns;
}

// White header: dark text, with the active/hovered link in a deeper amber that stays readable on white.
const NAV_ITEM = 'relative flex h-full items-center gap-1 text-[17px] font-medium transition-colors';
const navColor = (active) => (active ? 'text-amber-600' : 'text-neutral-800 hover:text-amber-600');

function NavItem({ to, children }) {
    return (
        <NavLink to={to} end={to === '/'} className={({ isActive }) => `${NAV_ITEM} ${navColor(isActive)}`}>
            {children}
        </NavLink>
    );
}

/**
 * Desktop dropdown: opens on hover, focus, or click, and closes on Escape or
 * navigation. A `mega` panel is centred under the whole header instead of the
 * trigger, so a wide menu never runs off the edge of the screen.
 */
function Dropdown({ id, label, open, onOpen, onClose, active, mega = false, panelClassName, children }) {
    return (
        <div className={`h-full ${mega ? '' : 'relative'}`} onMouseEnter={() => onOpen(id)} onMouseLeave={onClose}>
            <button
                type="button"
                className={`${NAV_ITEM} ${navColor(open || active)}`}
                aria-expanded={open}
                aria-controls={`nav-${id}`}
                onClick={() => (open ? onClose() : onOpen(id))}
            >
                {label}
                <ChevronDown className={`size-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            <div
                id={`nav-${id}`}
                className={`absolute top-full pt-2 transition-all duration-200 ${mega ? 'inset-x-0 flex justify-center px-4' : 'left-1/2 -translate-x-1/2'} ${open ? 'visible opacity-100' : 'invisible -translate-y-1 opacity-0'}`}
            >
                <div className={`rounded-2xl border bg-card shadow-[0_24px_60px_rgba(0,0,0,0.6)] ${mega ? '' : 'p-3'} ${panelClassName}`}>{children}</div>
            </div>
        </div>
    );
}

export default function Header() {
    const site = useSite();
    const location = useLocation();
    const scrolled = useScrolled();
    const [openMenu, setOpenMenu] = useState(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileSection, setMobileSection] = useState(null);

    const contacts = [
        site.phone && { href: `tel:${site.phone.replace(/[^+\d]/g, '')}`, label: site.phone, icon: Phone },
        site.email && { href: `mailto:${site.email}`, label: site.email, icon: Mail },
    ].filter(Boolean);
    const socials = socialEntries(site.social_links);

    useEffect(() => {
        setOpenMenu(null);
        setMobileOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setOpenMenu(null);
                setMobileOpen(false);
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    useEffect(() => {
        document.body.style.overflow = mobileOpen ? 'hidden' : '';

        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileOpen]);

    const serviceColumns = useMemo(() => buildServiceMenu(site.services), [site.services]);
    const servicesActive = location.pathname.startsWith('/service');
    // The top bar folds away once the page scrolls, leaving just the white bar.
    const showTopBar = !scrolled && !mobileOpen;

    return (
        <header className={`fixed inset-x-0 top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? 'shadow-[0_6px_24px_rgba(0,0,0,0.18)]' : ''}`}>
            <div
                className={`overflow-hidden bg-[#161616] text-white/75 transition-[height] duration-300 ${showTopBar ? 'h-10' : 'h-0'}`}
                aria-hidden={!showTopBar}
            >
                {/* Phone | business name | email on the left, social icons on the right. */}
                <div className="container-site flex h-10 items-center justify-between gap-4 text-[14px]">
                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                        {site.phone && (
                            <a
                                href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}
                                tabIndex={showTopBar ? undefined : -1}
                                className="flex shrink-0 items-center gap-1.5 font-medium text-white transition-colors hover:text-brand"
                            >
                                <Phone className="size-4 text-brand" aria-hidden="true" />
                                {site.phone}
                            </a>
                        )}
                        {site.phone && <span className="hidden text-white/30 md:inline" aria-hidden="true">|</span>}
                        <span className="hidden font-medium text-white md:inline">{site.name}</span>
                        {site.email && (
                            <a
                                href={`mailto:${site.email}`}
                                tabIndex={showTopBar ? undefined : -1}
                                className={`min-w-0 items-center gap-1.5 truncate transition-colors hover:text-brand ${site.phone ? 'hidden sm:flex' : 'flex'}`}
                            >
                                <Mail className="size-4 shrink-0 text-brand" aria-hidden="true" />
                                <span className="truncate">{site.email}</span>
                            </a>
                        )}
                    </div>
                    {socials.length > 0 && (
                        <div className="flex shrink-0 items-center gap-1">
                            {socials.map((social) => (
                                <a
                                    key={social.url}
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${site.name} on ${social.label}`}
                                    title={social.label}
                                    tabIndex={showTopBar ? undefined : -1}
                                    className="flex size-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-brand"
                                >
                                    <SocialIcon platform={social.platform} className="size-4" />
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="container-site">
                <div className="flex h-20 items-center justify-between gap-6">
                    <Logo tone="dark" />

                    <nav aria-label="Primary" className="hidden h-full items-center gap-9 lg:flex">
                        {LINKS_BEFORE.map((link) => (
                            <NavItem key={link.to} to={link.to}>
                                {link.label}
                            </NavItem>
                        ))}

                        <Dropdown
                            id="services"
                            label="Services"
                            open={openMenu === 'services'}
                            onOpen={setOpenMenu}
                            onClose={() => setOpenMenu(null)}
                            active={servicesActive}
                            mega
                            panelClassName="w-full max-w-[1120px]"
                        >
                            {serviceColumns.length > 0 ? (
                                <div
                                    className="grid divide-x divide-white/10"
                                    style={{ gridTemplateColumns: `repeat(${serviceColumns.length}, minmax(0, 1fr))` }}
                                >
                                    {serviceColumns.map((column, index) => (
                                        // eslint-disable-next-line react/no-array-index-key
                                        <div key={index} className="space-y-8 px-7 py-7">
                                            {column.map((group) => (
                                                <div key={group.title}>
                                                    <p className="mb-3 font-semibold text-brand">{group.title}</p>
                                                    <ul className="space-y-2.5">
                                                        {group.items.map((item) => (
                                                            <li key={item.slug}>
                                                                <Link
                                                                    to={`/services/${item.slug}`}
                                                                    className="inline-block text-[15px] leading-snug text-white/75 transition-colors hover:text-white"
                                                                >
                                                                    {item.label}
                                                                </Link>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                            {index === serviceColumns.length - 1 && (
                                                <Link
                                                    to="/service"
                                                    className="group/all inline-flex items-center gap-1.5 font-semibold text-brand hover:text-brand-soft"
                                                >
                                                    View All Services
                                                    <ArrowRight className="size-4 transition-transform group-hover/all:translate-x-1" aria-hidden="true" />
                                                </Link>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="p-6 text-sm text-muted-foreground">Services will appear here once they are published.</p>
                            )}
                        </Dropdown>

                        {LINKS_AFTER.map((link) => (
                            <NavItem key={link.to} to={link.to}>
                                {link.label}
                            </NavItem>
                        ))}
                    </nav>

                    <button
                        type="button"
                        className="flex size-11 items-center justify-center rounded-md border border-neutral-300 text-neutral-900 lg:hidden"
                        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-menu"
                        onClick={() => setMobileOpen((value) => !value)}
                    >
                        {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>
            </div>

            {mobileOpen && (
                <nav
                    id="mobile-menu"
                    aria-label="Mobile"
                    className="h-[calc(100dvh-5rem)] animate-fade-in overflow-y-auto overscroll-contain border-t border-white/10 bg-background px-4 pb-10 pt-4 sm:px-6 lg:hidden"
                >
                    {LINKS_BEFORE.map((link) => (
                        <MobileLink key={link.to} to={link.to}>
                            {link.label}
                        </MobileLink>
                    ))}

                    <MobileGroup
                        label="Services"
                        open={mobileSection === 'services'}
                        onToggle={() => setMobileSection(mobileSection === 'services' ? null : 'services')}
                    >
                        {serviceColumns.flat().map((group) => (
                            <div key={group.title}>
                                <p className="pb-1 pl-4 pt-5 text-sm font-semibold uppercase tracking-widest text-brand">{group.title}</p>
                                {group.items.map((item) => (
                                    <MobileLink key={item.slug} to={`/services/${item.slug}`} nested>
                                        {item.label}
                                    </MobileLink>
                                ))}
                            </div>
                        ))}
                        <MobileLink to="/service" nested>
                            View All Services
                        </MobileLink>
                    </MobileGroup>

                    {LINKS_AFTER.map((link) => (
                        <MobileLink key={link.to} to={link.to}>
                            {link.label}
                        </MobileLink>
                    ))}

                    <div className="mt-6 space-y-4">
                        <Button to="/contact">Get a Free Consultation</Button>
                        {contacts.map((contact) => (
                            <a key={contact.href} href={contact.href} className="flex items-center justify-center gap-2 font-semibold text-white">
                                <contact.icon className="size-4 text-brand" aria-hidden="true" />
                                {contact.label}
                            </a>
                        ))}
                    </div>
                </nav>
            )}
        </header>
    );
}

function MobileLink({ to, nested = false, children }) {
    return (
        <NavLink
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
                `block border-b border-white/10 py-4 font-medium transition-colors ${nested ? 'pl-4 text-base' : 'text-lg'} ${isActive ? 'text-brand' : 'text-white hover:text-brand'}`
            }
        >
            {children}
        </NavLink>
    );
}

function MobileGroup({ label, open, onToggle, children }) {
    return (
        <div>
            <button
                type="button"
                aria-expanded={open}
                onClick={onToggle}
                className="flex w-full items-center justify-between border-b border-white/10 py-4 text-lg font-medium text-white"
            >
                {label}
                <ChevronDown className={`size-5 text-brand transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {open && <div>{children}</div>}
        </div>
    );
}
