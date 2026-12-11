<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Star rating, where the review was left (e.g. Google), and when — shown on the
 * review cards and used to calculate the rating badge.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('testimonials', function (Blueprint $table) {
            $table->unsignedTinyInteger('rating')->default(5)->after('quote');
            $table->string('source', 20)->nullable()->after('rating');
            $table->date('reviewed_at')->nullable()->after('source');
        });
    }

    public function down(): void
    {
        Schema::table('testimonials', function (Blueprint $table) {
            $table->dropColumn(['rating', 'source', 'reviewed_at']);
        });
    }
};
