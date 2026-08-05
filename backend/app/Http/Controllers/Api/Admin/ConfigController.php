<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\SettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ConfigController extends Controller
{
    public function __construct(private SettingsService $settings)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'settings' => $this->settings->allGrouped(),
        ]);
    }

    public function updateMail(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'mailer' => ['required', 'string', Rule::in(['smtp', 'log', 'sendmail', 'array'])],
            'host' => ['nullable', 'string', 'max:255'],
            'port' => ['nullable', 'string', 'max:10'],
            'encryption' => ['nullable', 'string', Rule::in(['', 'tls', 'ssl'])],
            'username' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'max:255'],
            'from_address' => ['nullable', 'email', 'max:255'],
            'from_name' => ['nullable', 'string', 'max:255'],
        ]);

        $mail = $this->settings->updateGroup('mail', $validated);

        return response()->json([
            'message' => __('app.admin.config.mail.updated'),
            'mail' => $mail,
        ]);
    }

    public function updateStripe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
            'mode' => ['required', 'string', Rule::in(['test', 'live'])],
            'public_key' => ['nullable', 'string', 'max:255'],
            'secret_key' => ['nullable', 'string', 'max:255'],
            'webhook_secret' => ['nullable', 'string', 'max:255'],
        ]);

        $validated['enabled'] = $validated['enabled'] ? '1' : '0';

        $stripe = $this->settings->updateGroup('stripe', $validated);

        return response()->json([
            'message' => __('app.admin.config.stripe.updated'),
            'stripe' => $stripe,
        ]);
    }
}
