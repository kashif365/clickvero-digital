<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Facades\Http;
use Throwable;

/**
 * Verifies a Cloudflare Turnstile captcha token with Cloudflare's API.
 *
 * The captcha is switched on by setting TURNSTILE_SITE_KEY and
 * TURNSTILE_SECRET_KEY in .env; without them forms work as before (the
 * honeypot field still filters simple bots).
 */
class Turnstile implements ValidationRule
{
    public const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

    public static function enabled(): bool
    {
        return filled(config('services.turnstile.site_key')) && filled(config('services.turnstile.secret_key'));
    }

    /** Validation rules for the captcha token field, empty when the captcha is off. */
    public static function rules(): array
    {
        return self::enabled() ? ['required', 'string', new self] : ['nullable'];
    }

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        try {
            $response = Http::asForm()->timeout(8)->post(self::VERIFY_URL, [
                'secret' => config('services.turnstile.secret_key'),
                'response' => $value,
                'remoteip' => request()->ip(),
            ]);
        } catch (Throwable) {
            $fail('We could not verify the security check. Please try again.');

            return;
        }

        if ($response->json('success') !== true) {
            $fail('The security check failed. Please try again.');
        }
    }
}
