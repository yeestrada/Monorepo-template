<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('slug', 'admin')->first();

        if (! $adminRole) {
            $this->command?->error('Run RoleSeeder first.');

            return;
        }

        $password = 'admin';

        User::updateOrCreate(
            ['email' => 'admin@truckytech.com'],
            [
                'name' => 'Admin',
                'password' => $password,
                'email_verified_at' => now(),
                'role_id' => $adminRole->id,
            ]
        );
    }
}
