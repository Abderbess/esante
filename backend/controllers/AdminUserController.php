<?php

require_once __DIR__ . '/../core/JWTMiddleware.php';
require_once __DIR__ . '/../services/AdminUserService.php';

class AdminUserController
{
    public function getAll()
    {
        $user = JWTMiddleware::getUserFromToken();

        try {
            $service = new AdminUserService();
            $users = $service->getAllUsersWithRoles($user['id_user']);
            echo json_encode($users);
        } catch (Exception $e) {
            http_response_code($e->getCode() ?: 500);
            echo json_encode(['error' => $e->getMessage()]);
        }
    }
}
