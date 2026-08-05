<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->header('X-Locale')
            ?? $request->query('locale')
            ?? $request->getPreferredLanguage(['en', 'es'])
            ?? config('app.locale', 'en');

        $locale = is_string($locale) ? strtolower(substr($locale, 0, 2)) : 'en';

        if (! in_array($locale, ['en', 'es'], true)) {
            $locale = 'en';
        }

        app()->setLocale($locale);

        return $next($request);
    }
}
