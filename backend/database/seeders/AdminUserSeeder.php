<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $adminRole = Role::where('slug', 'admin')->first();

        if (! $adminRole) {
            $this->command?->error('Run RoleSeeder first.');

            return;
        }

        $password = env('ADMIN_PASSWORD');

        if (! filled($password)) {
            throw new RuntimeException(
                'ADMIN_PASSWORD must be set in the environment before seeding the admin user.'
            );
        }

        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Admin',
                'password' => $password,
                'email_verified_at' => now(),
                'role_id' => $adminRole->id,
            ]
        );
    }
}
