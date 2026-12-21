<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\AboutLegalPagesSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LegalPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_legal_pages_load_with_their_seo_titles(): void
    {
        $this->seed(AboutLegalPagesSeeder::class);

        $pages = [
            '/privacy-policy' => 'Privacy Policy | Affordable Digital Marketing Services',
            '/terms-and-conditions' => 'Terms &amp; Conditions | Affordable Digital Marketing Services',
            '/refund-policy' => 'Refund &amp; Return Policy | Affordable Digital Marketing Services',
            '/about' => 'About Us: Your Vision, Our Digital Strategy',
        ];

        foreach ($pages as $path => $title) {
            $this->get($path)->assertOk()->assertSee('<title>'.$title, false);
        }
    }

    public function test_legal_pages_are_listed_in_the_sitemap(): void
    {
        Storage::fake('public');

        $this->actingAs(User::factory()->create())->post(route('admin.sitemap.generate'));

        $xml = Storage::disk('public')->get('sitemap.xml');

        foreach (['privacy-policy', 'terms-and-conditions', 'refund-policy'] as $route) {
            $this->assertStringContainsString(route($route), $xml);
        }
    }
}
