<?php

require_once __DIR__ . '/../core/JWTMiddleware.php';
require_once __DIR__ . '/../services/AdminLogService.php';

class AdminLogController
{
    public function getByUserId($id_user)
    {
        JWTMiddleware::validateToken();

        $service = new AdminLogService();

        try {
            $logs = $service->getLogsByUserId($id_user);
            echo json_encode($logs);
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
    }
}
