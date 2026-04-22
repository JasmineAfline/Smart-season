<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Field;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class FieldController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        // Admin sees all, Agent sees only their assigned fields
        if ($user->role === 'admin') {
            return response()->json(Field::all());
        }

        return response()->json(Field::where('user_id', $user->id)->get());
    }

    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string',
                'crop_type' => 'required|string',
                'planting_date' => 'required|date',
                'area_size' => 'required|numeric',
                'stage' => 'required|string',
                'notes' => 'nullable|string',
                'user_id' => 'required|exists:users,id',
            ]);

            $field = Field::create($validated);
            return response()->json($field, 201);

        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, Field $field)
    {
        try {
            $validated = $request->validate([
                'name' => 'sometimes|string',
                'crop_type' => 'sometimes|string',
                'planting_date' => 'sometimes|date',
                'area_size' => 'sometimes|numeric',
                'stage' => 'sometimes|string',
                'notes' => 'nullable|string',
                'user_id' => 'sometimes|exists:users,id',
            ]);

            $field->update($validated);
            return response()->json($field);

        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function destroy(Field $field)
    {
        $field->delete();
        return response()->json(['message' => 'Deleted successfully']);
    }
}