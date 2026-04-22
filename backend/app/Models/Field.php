<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Field extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'crop_type', 'planting_date', 'area_size', 'user_id', 'stage', 'status', 'notes'
    ];

    
    protected static function booted()
    {
        static::saving(function ($field) {
            $plantingDate = Carbon::parse($field->planting_date);
            $daysSincePlanting = $plantingDate->diffInDays(Carbon::now());

            if ($field->stage === 'Harvested') {
                $field->status = 'Completed';
            } 
            
            elseif (($field->stage === 'Growing' || $field->stage === 'Ready') && $daysSincePlanting > 90) {
                $field->status = 'At Risk';
            } 
            else {
                $field->status = 'Active';
            }
        });
    }
}