<?php

require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../models/Patient.php';
require_once __DIR__ . '/../models/Caregiver.php';
require_once __DIR__ . '/../models/Admin.php';
require_once __DIR__ . '/../models/AdminLog.php';
require_once __DIR__ . '/../helpers/Mailer.php';
require_once __DIR__ . '/../config/env.php';

loadEnv();

class AuthService
{
    private function validatePassword($password)
    {
        return strlen($password) >= 8 &&
               preg_match('/[A-Z]/', $password) &&
               preg_match('/[a-z]/', $password) &&
               preg_match('/\d/', $password) &&
               preg_match('/[^A-Za-z0-9]/', $password);
    }

    public function register()
    {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['email'], $data['password'], $data['type'])) {
            http_response_code(400);
            return ['error' => 'Champs requis manquants'];
        }

        if (!$this->validatePassword($data['password'])) {
            http_response_code(400);
            return ['error' => 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.'];
        }

        $userModel = new User();
        if ($userModel->getByEmail($data['email'])) {
            http_response_code(409);
            return ['error' => 'Email déjà existante'];
        }

        $userId = $userModel->register($data);
        if (!$userId) {
            http_response_code(500);
            return ['error' => 'Erreur lors de la création du compte'];
        }

        switch ($data['type']) {
            case 'patient':
                (new Patient())->createPatient($userId);
                break;
            case 'caregiver':
                (new Caregiver())->createCaregiver($userId);
                (new Patient())->createPatient($userId);
                break;
            case 'admin':
                (new Admin())->createAdmin($userId);
                break;
        }

        $token = bin2hex(random_bytes(16));
        $userModel->setResetToken($data['email'], $token);
        $verifyLink = $_ENV['APP_URL'] . "/verify-email?token=$token";

        Mailer::send(
            $data['email'],
            "Vérification de votre email",
            "Cliquez ici pour vérifier votre email : $verifyLink"
        );

        return ['message' => 'Inscription réussie. Vérifiez votre email.'];
    }

    public function verifyEmail($token)
    {
        if (!$token) {
            http_response_code(400);
            return ['error' => 'Token manquant'];
        }

        $userModel = new User();
        if ($userModel->verifyEmail($token)) {
            return ['message' => 'Email vérifié avec succès'];
        } else {
            http_response_code(400);
            return ['error' => 'Token invalide ou expiré'];
        }
    }

    public function login()
    {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['email'], $data['password'])) {
            http_response_code(400);
            return ['error' => 'Email et mot de passe requis'];
        }

        $email = $data['email'];
        $now = time();
        $file = sys_get_temp_dir() . '/login_attempts.json';
        $attempts = file_exists($file) ? json_decode(file_get_contents($file), true) : [];

        if (!isset($attempts[$email])) {
            $attempts[$email] = ['count' => 0, 'last_attempt' => $now];
        }

        if ($now - $attempts[$email]['last_attempt'] > 120) {
            $attempts[$email] = ['count' => 0, 'last_attempt' => $now];
        }

        if ($attempts[$email]['count'] >= 5) {
            http_response_code(429);
            return ['error' => 'Trop de tentatives. Réessayez dans 2 minutes.'];
        }

        $userModel = new User();
        $user = $userModel->getByEmail($email);

        if (!$user || !password_verify($data['password'], $user['password'])) {
            $attempts[$email]['count']++;
            $attempts[$email]['last_attempt'] = $now;
            file_put_contents($file, json_encode($attempts));
            http_response_code(401);
            return ['error' => 'Identifiants invalides'];
        }

        $attempts[$email] = ['count' => 0, 'last_attempt' => $now];
        file_put_contents($file, json_encode($attempts));

        if (!$user['email_verified']) {
            http_response_code(403);
            return ['error' => 'Email non vérifié'];
        }

        $payload = [
            'id_user' => $user['id_user'],
            'email' => $user['email'],
            'exp' => time() + 3600
        ];

        $jwt = $this->generateJWT($payload);
        AdminLog::log($user['id_user'], 'Connexion', 'Connexion réussie de ' . $user['email']);
        return ['token' => $jwt];
    }

    public function forgotPassword()
    {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['email'])) {
            http_response_code(400);
            return ['error' => 'Email requis'];
        }

        $userModel = new User();
        $user = $userModel->getByEmail($data['email']);

        if (!$user) {
            http_response_code(404);
            return ['error' => 'Utilisateur introuvable'];
        }

        $token = bin2hex(random_bytes(16));
        $userModel->setResetToken($data['email'], $token);

        Mailer::send(
            $data['email'],
            "Réinitialisation du mot de passe",
            "Voici votre code de réinitialisation : $token\n\nCopiez ce code dans l'application e-Santé pour réinitialiser votre mot de passe."
        );

        return ['message' => 'Code de réinitialisation envoyé par e-mail.'];
    }

    public function resetPassword()
    {
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['token'], $data['new_password'])) {
            http_response_code(400);
            return ['error' => 'Token et nouveau mot de passe requis'];
        }

        if (!$this->validatePassword($data['new_password'])) {
            http_response_code(400);
            return ['error' => 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.'];
        }

        $userModel = new User();
        if ($userModel->resetPassword($data['token'], $data['new_password'])) {
            return ['message' => 'Mot de passe réinitialisé avec succès'];
        } else {
            http_response_code(400);
            return ['error' => 'Token invalide ou expiré'];
        }
    }

    private function generateJWT($payload)
    {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $base64Header = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
        $base64Payload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode(json_encode($payload)));
        $signature = hash_hmac('sha256', "$base64Header.$base64Payload", $_ENV['JWT_SECRET'], true);
        $base64Signature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
        return "$base64Header.$base64Payload.$base64Signature";
    }
}
