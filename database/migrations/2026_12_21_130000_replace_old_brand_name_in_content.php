<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The site was renamed from "Clickvora Digital" to "Affordable Digital Marketing
 * Services". Admin-managed content (blogs, services, page SEO, additional
 * content, settings…) was stored with the old name, so this rewrites it in
 * every text column. Visitor submissions and system tables are left alone.
 */
return new class extends Migration
{
    private const NAME = 'Affordable Digital Marketing Services';

    /** Applied in order: the longer phrases first, then the bare word. */
    private const REPLACEMENTS = [
        'Clickvora Digital' => self::NAME,
        'CLICKVORA DIGITAL' => 'AFFORDABLE DIGITAL MARKETING SERVICES',
        'Clickvora' => self::NAME,
        'CLICKVORA' => 'AFFORDABLE DIGITAL MARKETING SERVICES',
    ];

    private const SKIP_TABLES = [
        'migrations', 'users', 'password_reset_tokens', 'sessions', 'cache', 'cache_locks',
        'jobs', 'job_batches', 'failed_jobs', 'quotes',
    ];

    private const TEXT_TYPES = [
        'char', 'varchar', 'tinytext', 'text', 'mediumtext', 'longtext', 'json', 'jsonb',
        'character varying', 'character', 'nvarchar', 'nchar', 'ntext', 'clob',
    ];

    public function up(): void
    {
        foreach (Schema::getTables() as $table) {
            $name = $table['name'];
            if (in_array($name, self::SKIP_TABLES, true) || str_starts_with($name, 'sqlite_')) {
                continue;
            }

            foreach (Schema::getColumns($name) as $column) {
                $type = strtolower(preg_replace('/\(.*$/', '', $column['type_name'] ?? $column['type']));
                if (! in_array($type, self::TEXT_TYPES, true)) {
                    continue;
                }

                $this->replaceIn($name, $column['name']);
            }
        }

        Cache::flush();
    }

    private function replaceIn(string $table, string $column): void
    {
        $grammar = DB::getQueryGrammar();
        $wrapped = $grammar->wrap($column);

        $expression = $wrapped;
        $bindings = [];
        foreach (self::REPLACEMENTS as $from => $to) {
            $expression = "REPLACE({$expression}, ?, ?)";
            array_push($bindings, $from, $to);
        }

        DB::table($table)
            ->where($column, 'like', '%clickvora%')
            ->update([$column => DB::raw($this->bind($expression, $bindings))]);
    }

    /** Inline the (constant, quote-free) replacement strings as SQL literals. */
    private function bind(string $sql, array $bindings): string
    {
        foreach ($bindings as $value) {
            $sql = preg_replace('/\?/', DB::getPdo()->quote($value), $sql, 1);
        }

        return $sql;
    }

    public function down(): void
    {
        // Data-only rebrand: not reversed.
    }
};
