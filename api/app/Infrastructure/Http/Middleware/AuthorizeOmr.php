<?php

namespace App\Infrastructure\Http\Middleware;

use App\Infrastructure\Models\OmrClient;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Laravel\Sanctum\Sanctum;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

class AuthorizeOmr
{
    public function handle(Request $request, Closure $next): Response
    {
        $context = [
            'application' => OmrClient::APPLICATION,
            'route' => $request->route()->getName(),
            'course_offering_id' => $request->route('courseOfferingId'),
        ];

        $status = 500;

        try {
            $bearer = $request->bearerToken();
            abort_unless(is_string($bearer) && preg_match('/\A[1-9][0-9]{0,18}\|[a-f0-9]{64}\z/', $bearer), 401, 'Unauthenticated.');
            abort_if(filter_var(strstr($bearer, '|', true), FILTER_VALIDATE_INT) === false, 401, 'Unauthenticated.');

            $tokenModel = Sanctum::$personalAccessTokenModel;
            $token = $tokenModel::findToken($bearer);
            abort_unless($token?->tokenable instanceof OmrClient, 401, 'Unauthenticated.');

            $context['client_id'] = $token->tokenable->getKey();
            $context['institution'] = $token->tokenable->institution;
            $context['credential_id'] = $token->getKey();

            $expiration = config('sanctum.expiration');
            abort_unless(
                $token->expires_at?->isFuture()
                    && (! $expiration || $token->created_at->gt(now()->subMinutes($expiration))),
                401,
                'Unauthenticated.',
            );

            abort_unless(
                $token->tokenable->institution === config('omr.institution')
                    && in_array(OmrClient::READ, $token->abilities ?? [], true),
                403,
                'Forbidden.',
            );

            $response = $next($request);
            $status = $response->getStatusCode();
            $response->headers->set('Cache-Control', 'no-store, private');

            return $response;
        } catch (HttpExceptionInterface $exception) {
            $status = $exception->getStatusCode();
            throw $exception;
        } finally {
            Log::info('omr.access', $context + ['status' => $status]);
        }
    }
}
