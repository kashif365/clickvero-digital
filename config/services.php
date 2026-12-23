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

    // IP-to-country lookups for Admin → Country Access. The free DB-IP
    // "IP to Country Lite" database (CC BY 4.0) refreshes from Admin → Country Access.
    'geoip' => [
        'database' => env('GEOIP_DATABASE', database_path('geoip/dbip-country-lite.mmdb')),
        // Only enable when every request really comes through Cloudflare; the
        // CF-IPCountry header can be forged by anyone otherwise.
        'trust_cloudflare' => (bool) env('GEOIP_TRUST_CLOUDFLARE', false),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];
