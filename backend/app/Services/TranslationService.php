<?php

namespace App\Services;

class TranslationService
{
    /**
     * @return array<string, string>
     */
    public function forLocale(string $locale): array
    {
        $supported = ['en', 'es'];
        if (! in_array($locale, $supported, true)) {
            $locale = config('app.locale', 'en');
        }

        $translations = [];
        $appPath = lang_path($locale.'/app.php');

        if (file_exists($appPath)) {
            $translations = array_merge($translations, $this->flatten(require $appPath));
        }

        $appName = config('app.name');

        return array_map(
            fn ($value) => is_string($value) ? str_replace(':app_name', $appName, $value) : $value,
            $translations
        );
    }

    /**
     * @param  array<string, mixed>  $array
     * @return array<string, string>
     */
    private function flatten(array $array, string $prefix = ''): array
    {
        $result = [];

        foreach ($array as $key => $value) {
            $newKey = $prefix === '' ? (string) $key : $prefix.'.'.$key;

            if (is_array($value)) {
                $result = array_merge($result, $this->flatten($value, $newKey));
            } else {
                $result[$newKey] = $value;
            }
        }

        return $result;
    }
}
