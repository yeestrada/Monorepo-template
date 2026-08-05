<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RoleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = $request->string('search')->trim();
        $perPageOptions = [10, 15, 25, 50, 100];
        $perPage = (int) $request->input('per_page', 15);
        if (! in_array($perPage, $perPageOptions, true)) {
            $perPage = 15;
        }

        $query = Role::withCount('users')->orderBy('name');

        if ($search->isNotEmpty()) {
            $term = '%'.$search.'%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', $term)
                    ->orWhere('description', 'like', $term)
                    ->orWhere('slug', 'like', $term);
            });
        }

        $roles = $query->paginate($perPage);

        return response()->json([
            'data' => $roles->items(),
            'meta' => [
                'current_page' => $roles->currentPage(),
                'last_page' => $roles->lastPage(),
                'per_page' => $roles->perPage(),
                'total' => $roles->total(),
            ],
            'per_page_options' => $perPageOptions,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:roles,name'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', 'unique:roles,slug'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $slug = Str::slug($validated['slug']);

        if ($slug === 'admin' && ! $request->user()->isAdmin()) {
            return response()->json(['message' => __('app.admin.roles.cannot_modify_admin')], 403);
        }

        $role = Role::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
        ]);

        return response()->json(['message' => __('app.api.role_created'), 'role' => $role], 201);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'alpha_dash', Rule::unique('roles', 'slug')->ignore($role->id)],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $slug = Str::slug($validated['slug']);

        if (! $request->user()->isAdmin()) {
            if ($role->slug === 'admin' || $slug === 'admin') {
                return response()->json(['message' => __('app.admin.roles.cannot_modify_admin')], 403);
            }
        }

        $role->update([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
        ]);

        return response()->json(['message' => __('app.api.role_updated'), 'role' => $role]);
    }

    public function destroy(Request $request, Role $role): JsonResponse
    {
        if ($role->slug === 'admin') {
            return response()->json(['message' => __('app.admin.roles.cannot_delete_admin')], 422);
        }

        if ($request->user()->role_id === $role->id) {
            return response()->json(['message' => __('app.admin.roles.cannot_delete_own')], 403);
        }

        if ($role->users()->count() > 0) {
            return response()->json(['message' => __('app.admin.roles.cannot_delete_has_users')], 422);
        }

        $role->delete();

        return response()->json(['message' => __('app.api.role_deleted')]);
    }

    public function permissions(Role $role): JsonResponse
    {
        $role->load('permissions');
        $allPermissions = Permission::orderBy('name')->get();
        $assignedIds = $role->permissions->pluck('id')->all();

        return response()->json([
            'available' => $allPermissions->reject(fn ($p) => in_array($p->id, $assignedIds, true))->values(),
            'assigned' => $role->permissions->sortBy('name')->values(),
        ]);
    }

    public function updatePermissions(Request $request, Role $role): JsonResponse
    {
        if (! $request->user()->isAdmin()) {
            if ($role->slug === 'admin') {
                return response()->json(['message' => __('app.admin.roles.cannot_modify_admin')], 403);
            }

            if ($request->user()->role_id === $role->id) {
                return response()->json(['message' => __('app.admin.roles.cannot_modify_own_permissions')], 403);
            }
        }

        $permissionIds = $request->input('permission_ids', []);
        if (! is_array($permissionIds)) {
            $permissionIds = [];
        }

        $request->validate([
            'permission_ids' => ['nullable', 'array'],
            'permission_ids.*' => ['exists:permissions,id'],
        ]);

        $role->permissions()->sync($permissionIds);

        return response()->json([
            'success' => true,
            'message' => __('app.api.permissions_updated'),
        ]);
    }
}
