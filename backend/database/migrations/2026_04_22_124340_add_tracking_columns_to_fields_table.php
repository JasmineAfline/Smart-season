<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    
    public function up(): void
{
    Schema::table('fields', function (Blueprint $table) {
        if (!Schema::hasColumn('fields', 'stage')) {
            $table->string('stage')->default('Planted');
        }
        if (!Schema::hasColumn('fields', 'status')) {
            $table->string('status')->default('Active');
        }
        if (!Schema::hasColumn('fields', 'notes')) {
            $table->text('notes')->nullable();
        }
    });
}

    public function down(): void
    {
        Schema::table('fields', function (Blueprint $table) {
            
        });
    }
};
