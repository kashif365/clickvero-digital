import { ArrowUpRight, Eye, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import ContactSection from '../components/sections/ContactSection';
import CtaBanner from '../components/sections/CtaBanner';
import FaqSection from '../components/sections/FaqSection';
import LatestBlogs from '../components/sections/LatestBlogs';
import PageHero from '../components/sections/PageHero';
import Reasons from '../components/sections/Reasons';
import ServiceMarquee from '../components/sections/ServiceMarquee';
import Stats from '../components/sections/Stats';
import Testimonials from '../components/sections/Testimonials';
import Button from '../components/ui/Button';
import Reveal from '../components/ui/Reveal';
import { aboutValues, faqs, images } from '../content/site';
import { serviceIcon, useSite } from '../lib/site';
import { BrandText } from '../lib/brandLink';

/** "Our Services" list; each item links to its service page when that page is published. */
const SERVICES = [
    { label: 'Search Engine Optimization (SEO)', slug: 'seo-services' },
    { label: 'Social Media Marketing (SMM)', slug: 'social-media-marketing' },
    { label: 'Website Design & Development', slug: 'web-development' },
    { label: 'Google Ads & PPC Advertising', slug: 'pay-per-click-advertising' },
    { label: 'Content Marketing', slug: 'content-marketing' },
    { label: 'Graphic Design & Branding', slug: 'creative-graphic-design-services' },
    { label: 'Email Marketing', slug: 'email-marketing' },
];

export default function About() {
    const site = useSite();
    const published = new Set(site.services.map((service) => service.slug));

    return (
        <>
            <PageHero
                image={images.discussion}
                eyebrow="ABOUT US"
                title="Welcome to"
                accent={site.name}
                text={`You're visiting ${site.name}, your trusted partner in digital growth and online success. We are a creative digital marketing agency committed to helping businesses build a powerful online presence, connect with their target market, and achieve their marketing objectives.`}
                breadcrumbs={[{ label: 'About' }]}
                cta={{ to: '/contact', label: "Let's Talk" }}
            />

            <ServiceMarquee />

            <section className="py-12 md:py-20">
                <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
                    <div className="relative">
                        <img src={images.about} alt="The team collaborating" loading="lazy" className="aspect-[4/3] w-full rounded-[30px] object-cover" />
                        <div className="absolute -bottom-6 right-4 max-w-[260px] rounded-2xl bg-brand px-5 py-3 text-black shadow-xl sm:right-6 sm:px-6 sm:py-4">
                            <p className="text-lg font-bold leading-snug">Your Vision, Our Digital Strategy</p>
                        </div>
                    </div>
                    <div>
                        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-brand">Who we are</p>
                        <h2 className="text-2xl font-bold leading-tight md:text-3xl lg:text-4xl">
                            Every business deserves the chance to <span className="text-brand">grow online</span>
                        </h2>
                        <p className="mt-5 leading-relaxed text-muted-foreground">
                            At <BrandText>{site.name}</BrandText>, we believe every business should have the chance to expand in the digital world. Our team
                            specializes in innovative, measurable, and budget-friendly digital marketing solutions that meet your business
                            needs. From startups and small businesses to established brands, we help you get noticed in the fast-paced
                            online world.
                        </p>

                        <h3 className="mt-8 text-lg font-semibold">Our Services</h3>
                        <p className="mt-1 text-muted-foreground">We provide a wide range of digital marketing services, including:</p>
                        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                            {SERVICES.map((service) => {
                                const IconComponent = serviceIcon(service.slug);
                                const content = (
                                    <>
                                        <IconComponent className="size-4 shrink-0 text-brand" aria-hidden="true" />
                                        <span className="flex-1">{service.label}</span>
                                    </>
                                );

                                return (
                                    <li key={service.slug}>
                                        {published.has(service.slug) ? (
                                            <Link
                                                to={`/services/${service.slug}`}
                                                className="group flex items-center gap-3 rounded-xl border bg-card/50 px-4 py-3 text-sm font-medium transition-colors hover:border-brand/60"
                                            >
                                                {content}
                                                <ArrowUpRight
                                                    className="size-4 shrink-0 text-white/40 transition-colors group-hover:text-brand"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        ) : (
                                            <span className="flex items-center gap-3 rounded-xl border bg-card/50 px-4 py-3 text-sm font-medium">
                                                {content}
                                            </span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="mt-8">
                            <Button to="/contact">Book a Call</Button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-6 md:py-10">
                <div className="container-site grid gap-6 md:grid-cols-2">
                    <Reveal className="rounded-[30px] border bg-card p-8 md:p-10">
                        <span className="mb-5 flex size-12 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand">
                            <Target className="size-6" aria-hidden="true" />
                        </span>
                        <h2 className="text-2xl font-bold md:text-3xl">
                            Our <span className="text-brand">Mission</span>
                        </h2>
                        <p className="mt-4 leading-relaxed text-foreground/85">
                            Our aim is to equip companies with the right digital marketing strategies to build brand awareness, attract
                            potential customers, generate quality leads, and drive sustainable growth.
                        </p>
                    </Reveal>
                    <Reveal delay={80} className="rounded-[30px] border bg-card p-8 md:p-10">
                        <span className="mb-5 flex size-12 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 text-brand">
                            <Eye className="size-6" aria-hidden="true" />
                        </span>
                        <h2 className="text-2xl font-bold md:text-3xl">
                            Why <span className="text-brand">Choose Us</span>
                        </h2>
                        <p className="mt-4 leading-relaxed text-foreground/85">
                            We prioritize creativity, transparency, customer satisfaction, and measurable results. Every business is
                            different, so we provide a tailored marketing approach that aligns with your objectives and budget.
                        </p>
                    </Reveal>
                </div>
            </section>

            <Stats />
            <Reasons title="Marketing that" accent="moves you forward" items={aboutValues} />
            <Testimonials />

            <CtaBanner
                eyebrow={`${site.name} — Your Vision, Our Digital Strategy!`}
                title="Let's Grow"
                accent="Together!"
                paragraphs={[
                    `We're here to help you succeed. Turn your digital presence into a business opportunity with ${site.name}.`,
                ]}
                cta={{ to: '/contact', label: 'Start Your Project' }}
            />

            <FaqSection items={faqs.slice(0, 4)} />
            <LatestBlogs />
            <ContactSection />
        </>
    );
}
