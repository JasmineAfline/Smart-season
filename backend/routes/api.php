<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\FieldController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// This route allows a logged-in user to see their own profile info
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// This is the "Bridge" for your Fields management.
// It automatically handles GET (view), POST (create), 
// PUT (update), and DELETE (remove) requests.
Route::apiResource('fields', FieldController::class);