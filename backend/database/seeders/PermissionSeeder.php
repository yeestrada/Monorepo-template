<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            ['name' => 'admin.access', 'description' => 'Access admin dashboard'],
            ['name' => 'users.manage', 'description' => 'Manage users'],
            ['name' => 'roles.manage', 'description' => 'Manage roles and role permissions'],
            ['name' => 'permissions.manage', 'description' => 'Manage permissions'],
            ['name' => 'config.manage', 'description' => 'Manage system configuration'],
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(
                ['name' => $permission['name']],
                ['description' => $permission['description']]
            );
        }
    }
}
