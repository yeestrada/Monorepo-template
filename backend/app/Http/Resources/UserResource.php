<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $this->resource->loadMissing('role.permissions');

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'email_verified_at' => $this->email_verified_at,
            'role_id' => $this->role_id,
            'role' => $this->whenLoaded('role', function () {
                if (! $this->role) {
                    return null;
                }

                return [
                    'id' => $this->role->id,
                    'name' => $this->role->name,
                    'slug' => $this->role->slug,
                    'description' => $this->role->description,
                    'permissions' => $this->role->relationLoaded('permissions')
                        ? $this->role->permissions->map(fn ($p) => [
                            'id' => $p->id,
                            'name' => $p->name,
                            'description' => $p->description,
                        ])->values()
                        : [],
                ];
            }),
            'is_admin' => $this->isAdmin(),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
