<?php

require_once __DIR__ . '/../services/ProfileService.php';
require_once __DIR__ . '/../core/JWTMiddleware.php';

class ProfileController
{
    private $profileService;

    public function __construct()
    {
        $this->profileService = new ProfileService();
    }

    public function getProfile()
    {
        $userPayload = JWTMiddleware::getUserFromToken();

        if (!$userPayload) {
            http_response_code(401);
            echo json_encode(['error' => 'Token invalide ou expiré']);
            return;
        }

        $user = $this->profileService->getUserById($userPayload['id_user']);

        if (!$user) {
            http_response_code(404);
            echo json_encode(['error' => 'Utilisateur introuvable']);
            return;
        }

        echo json_encode([
            'first_name'  => $user['first_name'],
            'last_name'   => $user['last_name'],
            'email'       => $user['email'],
            'isCaregiver' => $this->profileService->isCaregiver($userPayload['id_user']),
            'is_admin'    => $this->profileService->isAdmin($userPayload['id_user']),
            'id_user'     => $userPayload['id_user']
        ]);
    }

    public function updateProfile()
    {
        $userPayload = JWTMiddleware::getUserFromToken();

        if (!$userPayload) {
            http_response_code(401);
            echo json_encode(['error' => 'Token invalide ou expiré']);
            return;
        }

        $data = json_decode(file_get_contents("php://input"), true);
        $firstName = $data['first_name'] ?? null;
        $lastName  = $data['last_name'] ?? null;
        $email     = $data['email'] ?? null;
        $phone     = $data['phone'] ?? null;

        $success = $this->profileService->updateProfile($userPayload['id_user'], $firstName, $lastName, $phone, $email);

        if ($success) {
            echo json_encode(['message' => 'Profil mis à jour avec succès']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Erreur lors de la mise à jour']);
        }
    }

    public function deleteAccount()
    {
        $userPayload = JWTMiddleware::getUserFromToken();

        if (!$userPayload) {
            http_response_code(401);
            echo json_encode(['error' => 'Token invalide']);
            return;
        }

        $success = $this->profileService->deleteAccount($userPayload['id_user']);

        if ($success) {
            echo json_encode(['message' => 'Compte supprimé avec succès']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Erreur lors de la suppression du compte']);
        }
    }
}
