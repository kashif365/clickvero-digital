<?php

namespace App\Http\Middleware;

use App\Models\SiteSetting;
use App\Services\GeoIp;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Blocks visitors from the countries chosen in Admin → Country Access.
 *
 * - Nothing is checked while the blocked list is empty.
 * - The admin panel (/admin) and the /up health check are never blocked, so
 *   an admin can't lock themselves out.
 * - Visitors whose country can't be determined are let through.
 */
class BlockCountries
{
    public function __construct(private GeoIp $geoIp) {}

    public function handle(Request $request, Closure $next): Response
    {
        $blocked = SiteSetting::current()->blocked_countries ?? [];

        if ($blocked === [] || $request->is('admin', 'admin/*', 'up')) {
            return $next($request);
        }

        $country = $this->geoIp->countryForRequest($request);

        if ($country === null || ! in_array($country, $blocked, true)) {
            return $next($request);
        }

        $headers = ['Cache-Control' => 'no-store, private'];

        if ($request->is('api/*') || $request->expectsJson()) {
            return response()->json(['message' => 'This website is not available in your country.'], 403, $headers);
        }

        return response()->view('errors.country-blocked', [
            'siteName' => SiteSetting::current()->site_name ?: config('app.name'),
        ], 403, $headers);
    }
}
