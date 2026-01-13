<?php

require_once __DIR__ . '/../services/TodayService.php';
require_once __DIR__ . '/../core/JWTMiddleware.php';

class TodayController {
    private $todayService;

    public function __construct() {
        $this->todayService = new TodayService();
    }

    public function index() {
        $payload = JWTMiddleware::getUserFromToken();
        if (!$payload) {
            http_response_code(401);
            echo json_encode(['error' => 'Token invalide ou expiré']);
            return;
        }

        $userId = $payload['id_user'];
        $result = $this->todayService->getTodayData($userId);

        if (isset($result['error'])) {
            http_response_code($result['status'] ?? 400);
            echo json_encode(['error' => $result['error']]);
        } else {
            echo json_encode($result);
        }
    }
}
