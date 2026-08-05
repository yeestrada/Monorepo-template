<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        Role::firstOrCreate(
            ['slug' => 'admin'],
            ['name' => 'Admin', 'description' => 'Full access to all modules']
        );

        Role::firstOrCreate(
            ['slug' => 'user'],
            ['name' => 'User', 'description' => 'Default authenticated user']
        );
    }
}
