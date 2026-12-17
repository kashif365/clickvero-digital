<?php

namespace App\Services;

use App\Models\Service;
use App\Models\SiteSetting;

/**
 * The free, rule-based chat assistant's answers. Everything comes from what the
 * site already publishes (services, their FAQs, contact details) plus a few
 * general answers. The browser matches visitor questions against these
 * entries by keyword: no AI service, no API key, no cost.
 */
class ChatKnowledge
{
    public function toArray(): array
    {
        $settings = SiteSetting::current();
        $brand = $settings->site_name ?: config('app.name');
        $services = Service::active()->ordered()->get(['name', 'slug', 'short_description', 'faqs']);
        $entries = [];

        $entries[] = [
            'id' => 'services',
            'question' => 'What services do you offer?',
            'keywords' => 'services offer provide do help what list everything all',
            'answer' => "{$brand} offers:\n".$services->map(fn (Service $service) => "- {$service->name}")->implode("\n")."\nTap one below or ask about any of them.",
            'link' => ['to' => '/services', 'label' => 'See all services'],
            'related' => $services->take(4)->map(fn (Service $service) => "service:{$service->slug}")->values()->all(),
        ];

        foreach ($this->general($brand, $settings) as $entry) {
            $entries[] = $entry;
        }

        foreach ($services as $service) {
            $entries[] = [
                'id' => "service:{$service->slug}",
                'question' => "Tell me about {$service->name}",
                'title' => $service->name,
                'keywords' => $service->name.' '.str_replace('-', ' ', $service->slug),
                'answer' => $this->plain($service->short_description) ?: "{$brand} provides {$service->name}. See the page for the details, or request a free quote.",
                'link' => ['to' => "/services/{$service->slug}", 'label' => "View {$service->name}"],
                'service' => $service->slug,
            ];

            foreach (array_values($service->faqs ?? []) as $index => $faq) {
                $question = $this->plain($faq['question'] ?? '');
                $answer = $this->plain($faq['answer'] ?? '');

                if ($question !== '' && $answer !== '') {
                    $entries[] = [
                        'id' => "faq:{$service->slug}:{$index}",
                        'question' => $question,
                        'keywords' => $service->name,
                        'answer' => $answer,
                        'link' => ['to' => "/services/{$service->slug}", 'label' => "More about {$service->name}"],
                        'service' => $service->slug,
                    ];
                }
            }
        }

        return [
            'brand' => $brand,
            'entries' => $entries,
        ];
    }

    private function general(string $brand, SiteSetting $settings): array
    {
        $contact = collect([
            $settings->contact_email ? "Email: {$settings->contact_email}" : null,
            $settings->contact_phone ? "Phone: {$settings->contact_phone}" : null,
        ])->filter()->implode("\n");

        return [
            [
                'id' => 'pricing',
                'question' => 'How much do your services cost?',
                'keywords' => 'price prices pricing cost costs charge fee fees rate rates budget package packages plan plans quote expensive cheap affordable how much',
                'answer' => "Every project is priced to fit your goals and budget, so there's no one-size-fits-all package. Tell us what you need and we'll send a free, no-obligation quote, usually within one business day.",
                'action' => 'quote',
            ],
            [
                'id' => 'process',
                'question' => 'How does your process work?',
                'keywords' => 'process work works working approach method steps start started begin onboarding how do you',
                'answer' => "We work in five steps:\n1. Discover: your business, market, customers and goals.\n2. Strategize: a prioritized marketing roadmap.\n3. Execute: campaigns, content and optimization.\n4. Measure: the numbers that matter to your business.\n5. Optimize: we keep refining based on the data.",
                'link' => ['to' => '/about', 'label' => 'About us'],
            ],
            [
                'id' => 'get-started',
                'question' => 'How do I get started?',
                'keywords' => 'start started begin hire sign signup onboard consultation free consultation book call meeting talk team person human agent someone representative',
                'answer' => 'Easy: tap "Get a free quote" and leave your name, email, phone and a few words about your project. Our team replies within one business day with next steps.',
                'action' => 'quote',
            ],
            [
                'id' => 'contact',
                'question' => 'How can I contact you?',
                'keywords' => 'contact reach email mail phone call number address location office touch',
                'answer' => trim("You can reach the {$brand} team here:\n{$contact}\nOr send us a message any time from the contact page."),
                'link' => ['to' => '/contact', 'label' => 'Contact us'],
            ],
            [
                'id' => 'results-time',
                'question' => 'How long does it take to see results?',
                'keywords' => 'long time timeline results soon fast quickly weeks months when',
                'answer' => 'It depends on the channel. Paid ads can bring traffic within days of launch, while SEO and content usually build over a few months. We set clear expectations for your market during the free consultation.',
                'action' => 'quote',
            ],
            [
                'id' => 'portfolio',
                'question' => 'Can I see your work?',
                'keywords' => 'portfolio work examples example projects samples case studies clients past previous done',
                'answer' => 'Yes! Our portfolio has websites, online stores, logos, social media designs, and SEO and Google Ads results.',
                'link' => ['to' => '/project', 'label' => 'View our portfolio'],
            ],
            [
                'id' => 'location',
                'question' => 'Where do you work?',
                'keywords' => 'usa us america united states location located based where country local area clients worldwide remote',
                'answer' => "{$brand} is a USA-focused digital marketing agency. We work remotely, so we can help businesses wherever they are.",
            ],
        ];
    }

    private function plain(?string $html): string
    {
        return trim(preg_replace('/[ \t]+/', ' ', html_entity_decode(strip_tags((string) $html), ENT_QUOTES | ENT_HTML5)));
    }
}
