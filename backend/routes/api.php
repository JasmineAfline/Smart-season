<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\FieldController;
use App\Http\Controllers\Api\AuthController;



// 1. Public Routes (Anyone can access these)
Route::post('/login', [AuthController::class, 'login']);

// 2. Protected Routes (Require a valid Sanctum token)
Route::middleware('auth:sanctum')->group(function () {
    
    // Get current logged-in user details
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // All Field CRUD operations (Create, Read, Update, Delete)
    Route::apiResource('fields', FieldController::class);

    
    Route::post('/logout', [AuthController::class, 'logout']);
});