<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    
   public function up(): void
    {
        Schema::create('fields', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g., "North Maize Section"
            $table->string('crop_type'); // e.g., "Maize", "Wheat"
            $table->date('planting_date');
            $table->enum('status', ['Healthy', 'At Risk', 'Harvested'])->default('Healthy');
            $table->decimal('area_size', 8, 2); // To track hectares/acres
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // Links the field to the agent (user)
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fields');
    }
};
