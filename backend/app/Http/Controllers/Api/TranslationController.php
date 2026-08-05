<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TranslationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TranslationController extends Controller
{
    public function __invoke(Request $request, TranslationService $translations): JsonResponse
    {
        $locale = $request->query('locale', $request->header('X-Locale', config('app.locale', 'en')));
        $locale = is_string($locale) ? strtolower(substr($locale, 0, 2)) : 'en';

        if (! in_array($locale, ['en', 'es'], true)) {
            $locale = 'en';
        }

        app()->setLocale($locale);

        return response()->json([
            'locale' => $locale,
            'translations' => $translations->forLocale($locale),
        ]);
    }
}
