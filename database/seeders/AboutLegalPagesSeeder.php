<?php

namespace Database\Seeders;

use App\Models\PageMeta;
use Illuminate\Database\Seeder;

/**
 * Meta titles and descriptions for the About page and the three legal pages
 * (Privacy Policy, Terms & Conditions, Refund & Return Policy). Only these four
 * routes are touched, so it is safe to run on a live database:
 *
 *     php artisan db:seed --class=AboutLegalPagesSeeder
 */
class AboutLegalPagesSeeder extends Seeder
{
    public function run(): void
    {
        $pages = [
            'about' => [
                'title' => 'About Us: Your Vision, Our Digital Strategy',
                'description' => 'Affordable Digital Marketing Services is a creative digital marketing agency helping startups, small businesses, and brands grow online with SEO, PPC, social media, content, design, and web development.',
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
