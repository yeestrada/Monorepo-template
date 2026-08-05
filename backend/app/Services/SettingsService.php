<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Crypt;

class SettingsService
{
    private const SECRET_KEYS = [
        'mail.password',
        'stripe.secret_key',
        'stripe.webhook_secret',
    ];

    /**
     * @return array<string, array<string, mixed>>
     */
    public function allGrouped(): array
    {
        return [
            'mail' => $this->getGroup('mail'),
            'stripe' => $this->getGroup('stripe'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function getGroup(string $group, bool $maskSecrets = true): array
    {
        $defaults = $this->defaults()[$group] ?? [];
        $stored = Setting::query()
            ->where('group', $group)
            ->pluck('value', 'key')
            ->all();

        $merged = array_merge($defaults, $stored);

        foreach ($merged as $key => $value) {
            if (! $this->isSecret($group, $key)) {
                continue;
            }

            $plain = $this->decryptSecret($value);
            $merged[$key.'_set'] = filled($plain);

            if ($maskSecrets) {
                $merged[$key] = $this->maskSecret($plain);
            } else {
                $merged[$key] = $plain ?? '';
            }
        }

        return $merged;
    }

    /**
     * Return a decrypted secret value for runtime use (mail, stripe, etc.).
     */
    public function getSecret(string $group, string $key): ?string
    {
        if (! $this->isSecret($group, $key)) {
            return null;
        }

        $value = Setting::query()
            ->where('group', $group)
            ->where('key', $key)
            ->value('value');

        return $this->decryptSecret($value);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function updateGroup(string $group, array $data): array
    {
        $allowed = array_keys($this->defaults()[$group] ?? []);

        foreach ($allowed as $key) {
            if (! array_key_exists($key, $data)) {
                continue;
            }

            $value = $data[$key];

            if ($this->isSecret($group, $key)) {
                // Keep existing secret when blank / masked placeholder is sent.
                if ($value === null || $value === '' || $this->looksMasked($value)) {
                    continue;
                }

                Setting::updateOrCreate(
                    ['group' => $group, 'key' => $key],
                    ['value' => Crypt::encryptString((string) $value)]
                );

                continue;
            }

            Setting::updateOrCreate(
                ['group' => $group, 'key' => $key],
                ['value' => is_bool($value) ? ($value ? '1' : '0') : (string) $value]
            );
        }

        return $this->getGroup($group);
    }

    /**
     * @return array<string, array<string, string>>
     */
    public function defaults(): array
    {
        return [
            'mail' => [
                'mailer' => 'smtp',
                'host' => '',
                'port' => '587',
                'encryption' => 'tls',
                'username' => '',
                'password' => '',
                'from_address' => '',
                'from_name' => config('app.name', 'Monorepo Template'),
            ],
            'stripe' => [
                'enabled' => '0',
                'mode' => 'test',
                'public_key' => '',
                'secret_key' => '',
                'webhook_secret' => '',
            ],
        ];
    }

    private function isSecret(string $group, string $key): bool
    {
        return in_array($group.'.'.$key, self::SECRET_KEYS, true);
    }

    private function maskSecret(?string $value): string
    {
        if (! filled($value)) {
            return '';
        }

        return '********';
    }

    private function looksMasked(mixed $value): bool
    {
        return is_string($value) && preg_match('/^\*+$/', $value) === 1;
    }

    private function decryptSecret(mixed $value): ?string
    {
        if (! filled($value) || ! is_string($value)) {
            return null;
        }

        try {
            return Crypt::decryptString($value);
        } catch (DecryptException) {
            // Legacy plaintext values stored before encryption was introduced.
            return $value;
        }
    }
}
