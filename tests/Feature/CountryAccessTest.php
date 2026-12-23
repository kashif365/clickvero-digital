<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use App\Models\User;
use App\Services\GeoIp;
use App\Services\GeoIpUpdater;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CountryAccessTest extends TestCase
{
    use RefreshDatabase;

    private const PAKISTAN_IP = '39.32.0.1';

    private const US_IP = '8.8.8.8';

    private function block(array $codes): void
    {
        SiteSetting::current()->update(['blocked_countries' => $codes]);
    }

    private function fromIp(string $ip): static
    {
        return $this->withServerVariables(['REMOTE_ADDR' => $ip]);
    }

    public function test_the_bundled_database_resolves_countries(): void
    {
        $geoIp = app(GeoIp::class);

        $this->assertTrue($geoIp->available());
        $this->assertSame('US', $geoIp->country(self::US_IP));
        $this->assertSame('PK', $geoIp->country(self::PAKISTAN_IP));
        $this->assertNull($geoIp->country('127.0.0.1'));
        $this->assertNull($geoIp->country('not-an-ip'));
    }

    public function test_nothing_is_blocked_by_default(): void
    {
        $this->fromIp(self::PAKISTAN_IP)->get('/')->assertOk();
    }

    public function test_visitors_from_a_blocked_country_get_the_blocked_page(): void
    {
        $this->block(['PK']);

        $this->fromIp(self::PAKISTAN_IP)->get('/')
            ->assertForbidden()
            ->assertSee("This website isn't available in your country", false)
            ->assertHeader('Cache-Control', 'no-store, private');

        $this->fromIp(self::PAKISTAN_IP)->get('/about')->assertForbidden();
        $this->fromIp(self::US_IP)->get('/')->assertOk();
    }

    public function test_api_requests_from_a_blocked_country_get_json(): void
    {
        $this->block(['PK']);

        $this->fromIp(self::PAKISTAN_IP)->getJson('/api/v1/services')
            ->assertForbidden()
            ->assertJson(['message' => 'This website is not available in your country.']);

        $this->fromIp(self::PAKISTAN_IP)->postJson('/api/v1/quotes', [])->assertForbidden();
    }

    public function test_unknown_countries_are_let_through(): void
    {
        $this->block(['PK', 'US']);

        $this->fromIp('127.0.0.1')->get('/')->assertOk();
    }

    public function test_the_admin_panel_is_never_blocked(): void
    {
        $this->block(['PK']);

        $this->fromIp(self::PAKISTAN_IP)->get(route('admin.login'))->assertOk();

        $this->actingAs(User::factory()->create())
            ->fromIp(self::PAKISTAN_IP)
            ->get(route('admin.country-access.edit'))
            ->assertOk();
    }

    public function test_the_cloudflare_header_is_ignored_unless_trusted(): void
    {
        $this->block(['US']);

        $this->fromIp(self::PAKISTAN_IP)->get('/', ['CF-IPCountry' => 'US'])->assertOk();

        config(['services.geoip.trust_cloudflare' => true]);

        $this->fromIp(self::PAKISTAN_IP)->get('/', ['CF-IPCountry' => 'US'])->assertForbidden();
    }

    public function test_guests_cannot_open_or_change_country_access(): void
    {
        $this->get(route('admin.country-access.edit'))->assertRedirect(route('admin.login'));
        $this->put(route('admin.country-access.update'), ['blocked' => ['US']])->assertRedirect(route('admin.login'));

        $this->assertSame([], SiteSetting::current()->blocked_countries ?? []);
    }

    public function test_admin_can_see_all_countries_and_save_blocked_ones(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)->get(route('admin.country-access.edit'))
            ->assertOk()
            ->assertSee('Website Access by Country')
            ->assertSee('Côte d’Ivoire')
            ->assertSee('Antarctica & Remote Islands');

        $this->actingAs($admin)
            ->put(route('admin.country-access.update'), ['blocked' => ['RU', 'CN', 'RU']])
            ->assertRedirect(route('admin.country-access.edit'))
            ->assertSessionHas('success', 'Saved. The website is now open in 248 countries and blocked in 2.');

        $this->assertSame(['CN', 'RU'], SiteSetting::current()->blocked_countries);

        // Saving with every switch on opens the site everywhere again.
        $this->actingAs($admin)->put(route('admin.country-access.update'), [])->assertRedirect();
        $this->assertSame([], SiteSetting::current()->blocked_countries);
    }

    public function test_unknown_country_codes_are_rejected(): void
    {
        $this->actingAs(User::factory()->create())
            ->put(route('admin.country-access.update'), ['blocked' => ['ZZ']])
            ->assertSessionHasErrors('blocked.0');

        $this->assertSame([], SiteSetting::current()->blocked_countries ?? []);
    }

    public function test_update_now_button_reports_a_failed_download_and_keeps_the_data(): void
    {
        Http::fake(['download.db-ip.com/*' => Http::response('', 404)]);
        $before = filemtime(config('services.geoip.database'));

        $this->actingAs(User::factory()->create())
            ->post(route('admin.country-access.database'))
            ->assertRedirect(route('admin.country-access.edit'))
            ->assertSessionHasErrors('database');

        $this->assertSame($before, filemtime(config('services.geoip.database')));
        $this->assertSame('US', app(GeoIp::class)->country(self::US_IP));
    }

    public function test_guests_cannot_trigger_a_database_update(): void
    {
        Http::fake();

        $this->post(route('admin.country-access.database'))->assertRedirect(route('admin.login'));

        Http::assertNothingSent();
    }

    public function test_opening_the_page_only_downloads_when_the_data_is_old(): void
    {
        Http::fake(['download.db-ip.com/*' => Http::response('', 404)]);
        $admin = User::factory()->create();

        // The bundled data is current, so nothing is downloaded.
        $this->travelTo(now()->startOfMonth()->addDays(5));
        $this->actingAs($admin)->get(route('admin.country-access.edit'))->assertOk();
        Http::assertNothingSent();

        // Two months later it's stale: one background attempt after the page is sent
        // (this month's file, then last month's).
        $this->travel(60)->days();
        $this->assertTrue(app(GeoIpUpdater::class)->isStale());
        $this->actingAs($admin)->get(route('admin.country-access.edit'))->assertOk()->assertSee('downloading in the background');
        Http::assertSentCount(2);

        // A failed attempt isn't retried on every visit.
        $this->assertFalse(Cache::add('geoip.auto-update', true, 60));
        $this->assertTrue(Cache::has('geoip.auto-update'));
    }
}
