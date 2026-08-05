<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasPermission
{
    /**
     * @param  string  ...$permissions
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => __('app.api.unauthenticated')], 401);
        }

        if ($user->isAdmin() || $user->hasAnyPermission($permissions)) {
            return $next($request);
        }

        return response()->json(['message' => __('app.api.forbidden')], 403);
    }
}
