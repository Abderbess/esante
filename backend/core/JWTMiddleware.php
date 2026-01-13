<?php

require_once __DIR__ . '/../config/env.php';

loadEnv();

class JWTMiddleware
{
    public static function getUserFromToken()
    {
        if (!isset($_SERVER['HTTP_AUTHORIZATION'])) return null;

        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];

        if (!str_starts_with($authHeader, 'Bearer ')) return null;

        $jwt = str_replace('Bearer ', '', $authHeader);
        $parts = explode('.', $jwt);

        if (count($parts) !== 3) return null;

        list($headerB64, $payloadB64, $signatureB64) = $parts;

        $header = json_decode(base64_decode(strtr($headerB64, '-_', '+/')), true);
        $payload = json_decode(base64_decode(strtr($payloadB64, '-_', '+/')), true);
        $signature = base64_decode(strtr($signatureB64, '-_', '+/'));

        if (!$payload || !$header) return null;

        $expected = hash_hmac('sha256', "$headerB64.$payloadB64", $_ENV['JWT_SECRET'], true);

        if (!hash_equals($expected, $signature)) return null;

        if (isset($payload['exp']) && $payload['exp'] < time()) return null;

        return $payload;
    }

    
    public static function validateToken()
    {
        $user = self::getUserFromToken();
        if (!$user) {
            http_response_code(401);
            echo json_encode(['error' => 'Token invalide ou expiré']);
            exit;
        }
    }
}
