<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

/**
 * Sets the agency's social profile links (shown in the header top bar and the
 * footer). Other settings — and any other social links — are left untouched.
 * The links can also be edited in the admin panel under SEO Settings.
 *
 *     php artisan db:seed --class=SocialLinksSeeder
 */
class SocialLinksSeeder extends Seeder
{
    public function run(): void
    {
        $settings = SiteSetting::current();

        $settings->social_links = array_merge($settings->social_links ?? [], [
            'facebook' => 'https://facebook.com/digitalmarketingsusa',
            'twitter' => 'https://x.com/adms_usa',
            'instagram' => 'https://www.instagram.com/affordabledigitalmarketingusa/',
        ]);

        $settings->save();
    }
}
