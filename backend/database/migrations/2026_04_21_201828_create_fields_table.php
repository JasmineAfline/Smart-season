<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
   
    
   public function up(): void
    {
        Schema::create('fields', function (Blueprint $table) {
            $table->id();
            $table->string('name'); 
            $table->string('crop_type'); 
            $table->date('planting_date');
            $table->enum('status', ['Healthy', 'At Risk', 'Harvested'])->default('Healthy');
            $table->decimal('area_size', 8, 2); 
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); 
            $table->timestamps();
            $table->string('status')->default('Healthy');
        });
    }

    
    public function down(): void
    {
        Schema::dropIfExists('fields');
    }
};
