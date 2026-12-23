import { Check } from 'lucide-react';
import ContactForm from '../components/sections/ContactForm';
import ContactSection from '../components/sections/ContactSection';
import CtaBanner from '../components/sections/CtaBanner';
import FaqSection from '../components/sections/FaqSection';
import FeatureBanner from '../components/sections/FeatureBanner';
import LatestBlogs from '../components/sections/LatestBlogs';
import Outcomes from '../components/sections/Outcomes';
import PageHero from '../components/sections/PageHero';
import ProcessPanels from '../components/sections/ProcessPanels';
import ProseSplit from '../components/sections/ProseSplit';
import ServiceMarquee from '../components/sections/ServiceMarquee';
import ServicesShowcase from '../components/sections/ServicesShowcase';
import Testimonials from '../components/sections/Testimonials';
import WhyChoose from '../components/sections/WhyChoose';
import WorkGallery from '../components/sections/WorkGallery';
import SectionHeading from '../components/ui/SectionHeading';
import { home, homeFaqs, images } from '../content/site';
import { useSite } from '../lib/site';
import { BrandText, NoBrandLinks } from '../lib/brandLink';

const PANEL = 'rounded-[30px] border border-white/10 bg-[#111111] p-6 md:p-8';

export default function Home() {
    const site = useSite();
    const brand = site.name.split(' ')[0];
    const { hero, intro, goals, audience, cta, faq } = home;

    return (
        <>
            <NoBrandLinks>
                <PageHero
                    tall
                    image={images.hero}
                    eyebrow={hero.eyebrow}
                    title={hero.title}
                    accent={hero.accent}
                    text={hero.text}
                    cta={{ to: '/contact', label: hero.cta }}
                >
                    <div className="animate-fade-up rounded-2xl border border-white/15 bg-black/55 p-6 backdrop-blur-md md:p-8">
                        <h2 className="text-2xl font-bold text-white">{hero.formTitle}</h2>
                        <p className="mb-6 mt-2 text-white/80">{hero.formText}</p>
                        <ContactForm submitLabel={hero.formSubmit} />
                    </div>
                </PageHero>
            </NoBrandLinks>

            <ServiceMarquee />

            <FeatureBanner
                heading={
                    <h2 className="mb-6 text-2xl font-bold leading-tight md:text-3xl lg:text-4xl">
                        Grow Faster With <span className="text-brand">{brand}</span>
                    </h2>
                }
                title={intro.title}
                accent={intro.accent}
                text={intro.paragraphs}
                image={images.about}
                imageAlt="Our team collaborating on a campaign plan"
                cta={{ to: '/contact', label: hero.cta }}
            />

            <ProseSplit title={goals.title} accent={goals.accent} paragraphs={goals.paragraphs}>
                <div className={PANEL}>
                    <h3 className="text-xl font-bold md:text-2xl">{audience.title}</h3>
                    <p className="mt-3 leading-relaxed text-white/75"><BrandText>{audience.text}</BrandText></p>
                    <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                        {audience.items.map((item) => (
                            <li key={item} className="flex items-start gap-3">
                                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-black">
                                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                                </span>
                                {item}
                            </li>
                        ))}
                    </ul>
                    <p className="mt-7 border-t border-white/10 pt-6 leading-relaxed text-white/75"><BrandText>{audience.note}</BrandText></p>
                </div>
            </ProseSplit>

            <WhyChoose />
            <ServicesShowcase />

            <ProcessPanels />

            <Outcomes />

            <section className="py-10 md:py-20">
                <div className="container-site">
                    <SectionHeading
                        title="Our Recent"
                        accent="Work"
                        text="Websites, online stores, brand identities, social media designs, and Google Ads campaigns we've delivered for growing businesses. Open any project to see it in full."
                    />
                    <WorkGallery pageSize={6} moreTo="/project" />
                </div>
            </section>

            <Testimonials />

            <CtaBanner
                eyebrow={cta.eyebrow}
                title={cta.title}
                accent={cta.accent}
                paragraphs={cta.paragraphs}
                cta={{ to: '/contact', label: cta.button }}
            />

            <FaqSection columns items={homeFaqs} text={faq.text} />
            <LatestBlogs />
            <ContactSection />
        </>
    );
}
