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
                'description' => 'Affordable Digital Marketing Services is a creative digital marketing agency helping startups, small businesses, and brands grow online with SEO, PPC, social media, content, design, and web development.',
            ],
            'blog' => [
                'title' => 'Blog | Affordable Digital Marketing Services',
                'description' => 'Insights on SEO, digital marketing, and online growth from the Affordable Digital Marketing Services team.',
            ],
            'contact' => [
                'title' => 'Contact Us | Affordable Digital Marketing Services',
                'description' => 'Get in touch with Affordable Digital Marketing Services for a free consultation. We work with clients remotely, wherever you are.',
            ],
            'faq' => [
                'title' => 'FAQ | Affordable Digital Marketing Services',
                'description' => 'Answers to frequently asked questions about our digital marketing services.',
            ],
            'pricing' => [
                'title' => 'Pricing | Affordable Digital Marketing Services',
                'description' => 'Explore Affordable Digital Marketing Services\' pricing plans and packages.',
            ],
            'project' => [
                'title' => 'Our Work | Affordable Digital Marketing Services',
                'description' => 'Browse case studies and campaign wins from Affordable Digital Marketing Services.',
            ],
            'project-details' => [
                'title' => 'Case Study | Affordable Digital Marketing Services',
                'description' => 'A detailed look at a digital marketing campaign delivered by Affordable Digital Marketing Services.',
            ],
            'service' => [
                'title' => 'Digital Marketing Services | Affordable Digital Marketing Services',
                'description' => 'Explore our full range of digital marketing services: SEO, social media marketing, PPC advertising, web development, content marketing, branding, and email marketing.',
            ],
            'team' => [
                'title' => 'Our Team | Affordable Digital Marketing Services',
                'description' => 'Meet the remote team behind Affordable Digital Marketing Services.',
            ],
            'team-details' => [
                'title' => 'Team Member | Affordable Digital Marketing Services',
                'description' => 'Learn more about a member of the Affordable Digital Marketing Services team.',
            ],
            'privacy-policy' => [
                'title' => 'Privacy Policy | Affordable Digital Marketing Services',
                'description' => 'Read the Affordable Digital Marketing Services Privacy Policy to learn how we collect, use, and protect your personal information when you use our website and services.',
            ],
            'terms-and-conditions' => [
                'title' => 'Terms & Conditions | Affordable Digital Marketing Services',
                'description' => 'The Terms & Conditions for using the Affordable Digital Marketing Services website and digital marketing services, including intellectual property, payments, and liability.',
            ],
            'refund-policy' => [
                'title' => 'Refund & Return Policy | Affordable Digital Marketing Services',
                'description' => 'Affordable Digital Marketing Services\'s Refund & Return Policy: refund eligibility, non-refundable services, cancellations, service issues, and refund processing times.',
            ],
        ];

        foreach ($pages as $route => $meta) {
            PageMeta::updateOrCreate(['route' => $route], $meta);
        }
    }
}
