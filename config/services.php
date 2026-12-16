<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    // Cloudflare Turnstile captcha on public forms and the admin login (see App\Rules\Turnstile).
    // Website chat assistant (Claude). Off until ANTHROPIC_API_KEY is set.
    'anthropic' => [
        'key' => env('ANTHROPIC_API_KEY'),
        'chat_model' => env('CHAT_ASSISTANT_MODEL', 'claude-opus-5-5'),
        // Most chat messages accepted per visitor (IP) per day, and across the whole site per day.
        'chat_daily_per_visitor' => (int) env('CHAT_ASSISTANT_DAILY_PER_VISITOR', 60),
        'chat_daily_total' => (int) env('CHAT_ASSISTANT_DAILY_TOTAL', 2000),
    ],

    'turnstile' => [
        'site_key' => env('TURNSTILE_SITE_KEY'),
        'secret_key' => env('TURNSTILE_SECRET_KEY'),
    ],

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];
