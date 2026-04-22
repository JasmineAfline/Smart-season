<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Field;
use Illuminate\Http\Request;

class FieldController extends Controller
{
    // 1. GET all fields (Read)
    public function index()
    {
        return response()->json(Field::all());
    }

    // 2. POST a new field (Create)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'crop_type' => 'required|string',
            'planting_date' => 'required|date',
            'area_size' => 'required|numeric',
            'user_id' => 'required|exists:users,id',
            'stage' => 'string', 
            'notes' => 'nullable|string'
        ]);

        $field = Field::create($validated);
        return response()->json($field, 201);
    }

    public function update(Request $request, Field $field)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'crop_type' => 'required|string',
            'planting_date' => 'required|date',
            'area_size' => 'required|numeric',
            'stage' => 'string',
            'notes' => 'nullable|string'
        ]);

        $field->update($validated);

        return response()->json($field);
    }

    // 3. DELETE a field (Delete)
    public function destroy(Field $field)
{
    $field->delete();

    // Return a 200 OK response so React knows it worked
    return response()->json(['message' => 'Field deleted successfully'], 200);
}
}