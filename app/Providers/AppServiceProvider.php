<?php

namespace App\Providers;

use App\Services\SeoResolver;
use App\Services\SitePayload;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\View\View;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Chat assistant: each message costs an API call, so cap it per visitor and site-wide.
        RateLimiter::for('chat', fn (Request $request) => [
            Limit::perMinute(8)->by('chat-min:'.$request->ip()),
            Limit::perDay(config('services.anthropic.chat_daily_per_visitor'))->by('chat-day:'.$request->ip()),
            Limit::perDay(config('services.anthropic.chat_daily_total'))->by('chat-total'),
        ]);

        view()->composer('partials.seo-meta', function (View $view) {
            $view->with('seo', app(SeoResolver::class)->resolve());
        });

        view()->composer('spa', function (View $view) {
            $view->with('site', app(SitePayload::class)->toArray());
        });
    }
}
