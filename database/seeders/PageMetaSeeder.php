<?php

namespace Database\Seeders;

use App\Models\PageMeta;
use Illuminate\Database\Seeder;

class PageMetaSeeder extends Seeder
{
    public function run(): void
    {
        $pages = [
            'home' => [
                'title' => 'Digital Marketing Services to Grow Your Business Fast',
                'description' => 'Turn clicks into customers with professional Digital Marketing Services. Get smarter SEO, paid advertising and marketing strategies built to grow your business.',
            ],
            'about' => [
                'title' => 'About Us: Your Vision, Our Digital Strategy',
                'description' => 'Clickvora Digital is a creative digital marketing agency helping startups, small businesses, and brands grow online with SEO, PPC, social media, content, design, and web development.',
            ],
            'blog' => [
                'title' => 'Blog | Clickvora Digital',
                'description' => 'Insights on SEO, digital marketing, and online growth from the Clickvora Digital team.',
            ],
            'contact' => [
                'title' => 'Contact Us | Clickvora Digital',
                'description' => 'Get in touch with Clickvora Digital for a free consultation. We work with clients remotely, wherever you are.',
            ],
            'faq' => [
                'title' => 'FAQ | Clickvora Digital',
                'description' => 'Answers to frequently asked questions about our digital marketing services.',
            ],
            'pricing' => [
                'title' => 'Pricing | Clickvora Digital',
                'description' => 'Explore Clickvora Digital\' pricing plans and packages.',
            ],
            'project' => [
                'title' => 'Our Work | Clickvora Digital',
                'description' => 'Browse case studies and campaign wins from Clickvora Digital.',
            ],
            'project-details' => [
                'title' => 'Case Study | Clickvora Digital',
                'description' => 'A detailed look at a digital marketing campaign delivered by Clickvora Digital.',
            ],
            'service' => [
                'title' => 'Digital Marketing Services | Clickvora Digital',
                'description' => 'Explore our full range of digital marketing services: SEO, social media marketing, PPC advertising, web development, content marketing, branding, and email marketing.',
            ],
            'team' => [
                'title' => 'Our Team | Clickvora Digital',
                'description' => 'Meet the remote team behind Clickvora Digital.',
            ],
            'team-details' => [
                'title' => 'Team Member | Clickvora Digital',
                'description' => 'Learn more about a member of the Clickvora Digital team.',
            ],
            'privacy-policy' => [
                'title' => 'Privacy Policy | Clickvora Digital',
                'description' => 'Read the Clickvora Digital Privacy Policy to learn how we collect, use, and protect your personal information when you use our website and services.',
            ],
            'terms-and-conditions' => [
                'title' => 'Terms & Conditions | Clickvora Digital',
                'description' => 'The Terms & Conditions for using the Clickvora Digital website and digital marketing services, including intellectual property, payments, and liability.',
            ],
            'refund-policy' => [
                'title' => 'Refund & Return Policy | Clickvora Digital',
                'description' => 'Clickvora Digital\'s Refund & Return Policy: refund eligibility, non-refundable services, cancellations, service issues, and refund processing times.',
            ],
        ];

        foreach ($pages as $route => $meta) {
            PageMeta::updateOrCreate(['route' => $route], $meta);
        }
    }
}
