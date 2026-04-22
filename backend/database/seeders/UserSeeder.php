<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
   public function run(): void
{
    // Create an Admin
    \App\Models\User::create([
        'name' => 'Admin Coordinator',
        'email' => 'admin@test.com',
        'password' => \Illuminate\Support\Facades\Hash::make('password123'),
        'role' => 'admin',
    ]);

    // Create a Field Agent
    \App\Models\User::create([
        'name' => 'Agent Joseph',
        'email' => 'agent@test.com',
        'password' => \Illuminate\Support\Facades\Hash::make('password123'),
        'role' => 'agent',
    ]);
}
}
