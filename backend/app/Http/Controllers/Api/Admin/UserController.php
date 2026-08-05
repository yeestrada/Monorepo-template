<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = $request->string('search')->trim();
        $perPageOptions = [10, 15, 25, 50, 100];
        $perPage = (int) $request->input('per_page', 15);
        if (! in_array($perPage, $perPageOptions, true)) {
            $perPage = 15;
        }

        $query = User::with('role')->orderBy('name');

        if ($search->isNotEmpty()) {
            $term = '%'.$search.'%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', $term)
                    ->orWhere('email', 'like', $term)
                    ->orWhereHas('role', function ($q2) use ($term) {
                        $q2->where('name', 'like', $term);
                    });
            });
        }

        $users = $query->paginate($perPage);

        return response()->json([
            'data' => UserResource::collection($users->items())->resolve(),
            'meta' => [
                'current_page' => $users->currentPage(),
                'last_page' => $users->lastPage(),
                'per_page' => $users->perPage(),
                'total' => $users->total(),
            ],
            'roles' => Role::orderBy('name')->get(['id', 'name', 'slug']),
            'per_page_options' => $perPageOptions,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'confirmed', Password::defaults()],
            'role_id' => ['nullable', 'exists:roles,id'],
        ]);

        $roleId = $validated['role_id']
            ?? Role::where('slug', 'user')->value('id');

        if ($this->isAdminRoleId($roleId) && ! $request->user()->isAdmin()) {
            return response()->json(['message' => __('app.admin.users.cannot_assign_admin')], 403);
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role_id' => $roleId,
        ]);

        return response()->json([
            'message' => __('app.api.user_created'),
            'user' => (new UserResource($user->load('role')))->resolve(),
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'role_id' => ['required', 'exists:roles,id'],
            'password' => ['nullable', 'string', 'confirmed', Password::defaults()],
        ]);

        if ($user->id === $request->user()->id && (int) $validated['role_id'] !== (int) $user->role_id) {
            return response()->json(['message' => __('app.admin.users.cannot_change_own_role')], 403);
        }

        if ($this->isAdminRoleId($validated['role_id']) && ! $request->user()->isAdmin()) {
            return response()->json(['message' => __('app.admin.users.cannot_assign_admin')], 403);
        }

        $payload = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role_id' => $validated['role_id'],
        ];

        $passwordChanged = ! empty($validated['password']);

        if ($passwordChanged) {
            $payload['password'] = $validated['password'];
        }

        $user->update($payload);

        if ($passwordChanged) {
            $user->tokens()->delete();
        }

        return response()->json([
            'message' => __('app.api.user_updated'),
            'user' => (new UserResource($user->fresh('role')))->resolve(),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => __('app.admin.users.cannot_delete_self')], 422);
        }

        $user->delete();

        return response()->json(['message' => __('app.api.user_deleted')]);
    }

    private function isAdminRoleId(mixed $roleId): bool
    {
        if ($roleId === null) {
            return false;
        }

        return Role::where('id', $roleId)->where('slug', 'admin')->exists();
    }
}
