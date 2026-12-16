<?php

namespace Tests\Feature;

use App\Models\Quote;
use App\Models\User;
use App\Rules\Turnstile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CaptchaTest extends TestCase
{
    use RefreshDatabase;

    private array $quote = ['name' => 'Jane', 'email' => 'jane@example.com', 'phone' => '5552345678', 'message' => 'Hello'];

    private function enableCaptcha(): void
    {
        config(['services.turnstile.site_key' => 'site-key', 'services.turnstile.secret_key' => 'secret-key']);
    }

    public function test_quotes_work_without_a_captcha_when_it_is_not_configured(): void
    {
        $this->postJson('/api/v1/quotes', $this->quote)->assertCreated();
        $this->assertSame(1, Quote::count());
        $this->assertNull(app(\App\Services\SitePayload::class)->toArray()['captcha_site_key']);
    }

    public function test_honeypot_submissions_look_successful_but_are_not_saved(): void
    {
        $this->postJson('/api/v1/quotes', $this->quote + ['company_website' => 'http://spam.example'])->assertCreated();
        $this->post('/contact', $this->quote + ['company_website' => 'http://spam.example'])->assertRedirect();

        $this->assertSame(0, Quote::count());
    }

    public function test_quote_requires_a_valid_captcha_when_configured(): void
    {
        $this->enableCaptcha();
        Http::fake([Turnstile::VERIFY_URL => Http::sequence()->push(['success' => false])->push(['success' => true])]);

        $this->assertSame('site-key', app(\App\Services\SitePayload::class)->toArray()['captcha_site_key']);

        $this->postJson('/api/v1/quotes', $this->quote)->assertUnprocessable()->assertJsonValidationErrors(['captcha_token']);
        $this->postJson('/api/v1/quotes', $this->quote + ['captcha_token' => 'bad'])->assertUnprocessable()->assertJsonValidationErrors(['captcha_token']);
        $this->postJson('/api/v1/quotes', $this->quote + ['captcha_token' => 'good'])->assertCreated();

        $this->assertSame(1, Quote::count());
        Http::assertSent(fn ($request) => $request['secret'] === 'secret-key' && $request['response'] === 'good');
    }

    public function test_admin_login_requires_the_captcha_when_configured(): void
    {
        $this->enableCaptcha();
        Http::fake([Turnstile::VERIFY_URL => Http::response(['success' => true])]);
        $user = User::factory()->create(['password' => bcrypt('secret-pass')]);

        $this->get(route('admin.login'))->assertOk()->assertSee('cf-turnstile', false);

        $this->post(route('admin.login.submit'), ['email' => $user->email, 'password' => 'secret-pass'])
            ->assertSessionHasErrors('cf-turnstile-response');
        $this->assertGuest();

        $this->post(route('admin.login.submit'), ['email' => $user->email, 'password' => 'secret-pass', 'cf-turnstile-response' => 'good'])
            ->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($user);
    }
}
