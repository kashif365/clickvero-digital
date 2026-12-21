<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Rebrands the site to "Affordable Digital Marketing Services" and sets the
 * business phone number and address on the single site settings row.
 * These remain editable afterwards in Admin → SEO Settings.
 */
return new class extends Migration
{
    private const NAME = 'Affordable Digital Marketing Services';

    public function up(): void
    {
        $values = [
            'contact_phone' => '(737) 307-6005',
            'contact_address' => '5900 Balcones Drive, Ste 18203, Austin, TX',
            'updated_at' => now(),
        ];

        $row = DB::table('site_settings')->where('id', 1)->first();

        if ($row === null) {
            DB::table('site_settings')->insert($values + [
                'id' => 1,
                'site_name' => self::NAME,
                'default_robots_index' => true,
                'default_robots_follow' => true,
                'created_at' => now(),
            ]);
        } else {
            $values['site_name'] = self::NAME;
            if ($row->title_suffix !== null && str_contains($row->title_suffix, 'Clickvora')) {
                $values['title_suffix'] = str_replace('Clickvora Digital', self::NAME, $row->title_suffix);
            }
            if ($row->organization_name === null || str_contains($row->organization_name, 'Clickvora')) {
                $values['organization_name'] = self::NAME;
            }

            DB::table('site_settings')->where('id', 1)->update($values);
        }

        Cache::forget('site_settings.current');
    }

    public function down(): void
    {
        // Data-only change: the previous values are not restored.
    }
};
