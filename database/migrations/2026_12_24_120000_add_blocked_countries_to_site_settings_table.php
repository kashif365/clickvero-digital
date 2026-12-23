<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;

/**
 * Countries whose visitors can't open the public website (Admin → Country Access).
 * Empty by default, so nothing is blocked until an admin chooses countries.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->json('blocked_countries')->nullable()->after('social_links');
        });

        Cache::forget('site_settings.current');
    }

    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->dropColumn('blocked_countries');
        });

        Cache::forget('site_settings.current');
    }
};
