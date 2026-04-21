<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema; // Add this
use Illuminate\Support\Facades\DB;     // Add this

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // This forces the MySQL connection to use the compatible collation
        if (config('database.default') === 'mysql') {
            DB::statement("SET NAMES 'utf8mb4' COLLATE 'utf8mb4_unicode_ci'");
        }
        
        Schema::defaultStringLength(191);
    }
}