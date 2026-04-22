<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;     

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        
        if (config('database.default') === 'mysql') {
            DB::statement("SET NAMES 'utf8mb4' COLLATE 'utf8mb4_unicode_ci'");
        }
        
        Schema::defaultStringLength(191);
    }
}