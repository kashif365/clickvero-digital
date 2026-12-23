<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use MaxMind\Db\Reader;
use Throwable;

/**
 * Downloads the latest free DB-IP "IP to Country Lite" database (CC BY 4.0,
 * https://db-ip.com). DB-IP publishes a new file at the start of each month;
 * this tries this month's, then last month's. No scheduler is needed: the
 * admin Country Access page refreshes it when it gets old, and has an
 * "Update now" button.
 */
class GeoIpUpdater
{
    private const URL = 'https://download.db-ip.com/free/dbip-country-lite-%s.mmdb.gz';

    /** Data older than this is refreshed automatically when an admin opens the page. */
    public const MAX_AGE_DAYS = 35;

    /** Wait this long between automatic attempts, so a failing download isn't retried on every visit. */
    private const RETRY_HOURS = 6;

    public function __construct(private GeoIp $geoIp) {}

    public function isStale(): bool
    {
        $builtAt = $this->geoIp->builtAt();

        return $builtAt === null || $builtAt < now()->subDays(self::MAX_AGE_DAYS);
    }

    /** Updates in the background (after the page is sent) when the data is old. */
    public function refreshIfStale(): void
    {
        if (! $this->isStale() || ! Cache::add('geoip.auto-update', true, now()->addHours(self::RETRY_HOURS))) {
            return;
        }

        app()->terminating(function () {
            $result = $this->update();

            if (! $result['ok']) {
                Log::warning('Automatic GeoIP update failed.', ['message' => $result['message']]);
            }
        });
    }

    /**
     * @return array{ok: bool, message: string}
     */
    public function update(): array
    {
        $target = (string) config('services.geoip.database');
        $directory = dirname($target);

        if (! is_dir($directory) && ! @mkdir($directory, 0755, true) && ! is_dir($directory)) {
            return ['ok' => false, 'message' => "Can't create the folder {$directory}."];
        }

        $problem = 'No country database could be downloaded.';

        foreach ([now(), now()->subMonthNoOverflow()] as $month) {
            try {
                $response = Http::timeout(120)->get(sprintf(self::URL, $month->format('Y-m')));
            } catch (Throwable $e) {
                $problem = 'The download failed: '.$e->getMessage();

                continue;
            }

            if (! $response->successful()) {
                $problem = "The download wasn't available (HTTP {$response->status()}).";

                continue;
            }

            $data = @gzdecode($response->body());

            if ($data === false || $data === '') {
                $problem = 'The download was not a valid file.';

                continue;
            }

            $temporary = $target.'.download';
            file_put_contents($temporary, $data);

            if (! $this->looksValid($temporary)) {
                @unlink($temporary);
                $problem = 'The downloaded database failed a test lookup.';

                continue;
            }

            $this->geoIp->close();

            if (! @rename($temporary, $target)) {
                @unlink($temporary);

                return ['ok' => false, 'message' => "Can't replace {$target}. Check that the folder is writable."];
            }

            return ['ok' => true, 'message' => 'Country data updated ('.round(strlen($data) / 1048576, 1).' MB).'];
        }

        return ['ok' => false, 'message' => $problem.' The current data was kept.'];
    }

    private function looksValid(string $path): bool
    {
        try {
            $reader = new Reader($path);
            $us = $reader->get('8.8.8.8')['country']['iso_code'] ?? null;
            $reader->close();

            return $us === 'US';
        } catch (Throwable $e) {
            return false;
        }
    }
}
