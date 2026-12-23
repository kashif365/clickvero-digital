<?php

namespace App\Console\Commands;

use App\Services\GeoIpUpdater;
use Illuminate\Console\Command;

/** Same as the "Update now" button on Admin → Country Access. */
class UpdateGeoIpDatabase extends Command
{
    protected $signature = 'geoip:update';

    protected $description = 'Download the latest DB-IP IP-to-country database for country blocking';

    public function handle(GeoIpUpdater $updater): int
    {
        $result = $updater->update();

        $result['ok'] ? $this->info($result['message']) : $this->error($result['message']);

        return $result['ok'] ? self::SUCCESS : self::FAILURE;
    }
}
