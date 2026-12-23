<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use MaxMind\Db\Reader;
use Throwable;

/**
 * Looks up a visitor's country (ISO 3166-1 alpha-2 code, e.g. "US") from their
 * IP address, using a local MaxMind-format database file. Returns null when the
 * country can't be determined (private/local IPs, unknown ranges, no database),
 * and callers treat null as "allow".
 */
class GeoIp
{
    private ?Reader $reader = null;

    private bool $opened = false;

    public function countryForRequest(Request $request): ?string
    {
        if (config('services.geoip.trust_cloudflare')) {
            $header = strtoupper((string) $request->header('CF-IPCountry'));

            if (preg_match('/^[A-Z]{2}$/', $header) && ! in_array($header, ['XX', 'T1'], true)) {
                return $header;
            }
        }

        return $this->country((string) $request->ip());
    }

    public function country(string $ip): ?string
    {
        if (! filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
            return null;
        }

        $reader = $this->reader();

        if ($reader === null) {
            return null;
        }

        try {
            $code = $reader->get($ip)['country']['iso_code'] ?? null;
        } catch (Throwable $e) {
            return null;
        }

        return is_string($code) && preg_match('/^[A-Z]{2}$/', $code) ? $code : null;
    }

    /** Whether a usable database file is installed. */
    public function available(): bool
    {
        return $this->reader() !== null;
    }

    /** When the installed database was built, if known. */
    public function builtAt(): ?\DateTimeImmutable
    {
        $epoch = $this->reader()?->metadata()->buildEpoch;

        return $epoch ? (new \DateTimeImmutable('@'.$epoch)) : null;
    }

    /** Releases the database file (so it can be replaced) and reopens it on next use. */
    public function close(): void
    {
        try {
            $this->reader?->close();
        } catch (Throwable $e) {
            // Already closed.
        }

        $this->reader = null;
        $this->opened = false;
    }

    private function reader(): ?Reader
    {
        if (! $this->opened) {
            $this->opened = true;
            $path = (string) config('services.geoip.database');

            if (is_file($path)) {
                try {
                    $this->reader = new Reader($path);
                } catch (Throwable $e) {
                    Log::warning('GeoIP database could not be opened.', ['path' => $path, 'error' => $e->getMessage()]);
                }
            }
        }

        return $this->reader;
    }
}
