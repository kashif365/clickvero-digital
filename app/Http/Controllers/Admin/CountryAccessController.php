<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use App\Services\GeoIp;
use App\Services\GeoIpUpdater;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Admin → Country Access: choose which countries can open the public website. */
class CountryAccessController extends Controller
{
    public function edit(Request $request, GeoIp $geoIp, GeoIpUpdater $updater)
    {
        // Keeps the country data fresh without a scheduled task: when it's over a
        // month old, a new copy downloads after this page has been sent.
        $updater->refreshIfStale();

        $countries = config('countries');
        $regions = collect($countries)->pluck('region')->unique()->sort()->values();
        $yourCountry = $geoIp->countryForRequest($request);

        return view('admin.country-access.edit', [
            'countries' => $countries,
            'regions' => $regions,
            'blocked' => SiteSetting::current()->blocked_countries ?? [],
            'yourCountry' => $yourCountry,
            'yourCountryName' => $yourCountry ? ($countries[$yourCountry]['name'] ?? $yourCountry) : null,
            'databaseReady' => $geoIp->available(),
            'databaseBuiltAt' => $geoIp->builtAt(),
            'databaseStale' => $updater->isStale(),
        ]);
    }

    /** The "Update now" button. */
    public function updateDatabase(GeoIpUpdater $updater)
    {
        $result = $updater->update();

        $redirect = redirect()->route('admin.country-access.edit');

        return $result['ok'] ? $redirect->with('success', $result['message']) : $redirect->withErrors(['database' => $result['message']]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'blocked' => ['nullable', 'array'],
            'blocked.*' => ['string', Rule::in(array_keys(config('countries')))],
        ]);

        $blocked = array_values(array_unique($data['blocked'] ?? []));
        sort($blocked);

        SiteSetting::current()->update(['blocked_countries' => $blocked]);

        $open = count(config('countries')) - count($blocked);

        return redirect()
            ->route('admin.country-access.edit')
            ->with('success', "Saved. The website is now open in {$open} ".str('country')->plural($open).' and blocked in '.count($blocked).'.');
    }
}
