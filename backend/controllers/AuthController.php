<?php

require_once __DIR__ . '/../services/AuthService.php';
require_once __DIR__ . '/../core/JWTMiddleware.php';

class AuthController
{
    private $service;

    public function __construct()
    {
        $this->service = new AuthService();
    }

    public function register()
    {
        echo json_encode($this->service->register());
    }

    public function verifyEmail()
    {
        echo json_encode($this->service->verifyEmail($_GET['token'] ?? null));
    }

    public function login()
    {
        echo json_encode($this->service->login());
    }

    public function forgotPassword()
    {
        echo json_encode($this->service->forgotPassword());
    }

    public function resetPassword()
    {
        echo json_encode($this->service->resetPassword());
    }
}
