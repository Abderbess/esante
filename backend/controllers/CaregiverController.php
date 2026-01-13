<?php

require_once __DIR__ . '/../services/CaregiverService.php';
require_once __DIR__ . '/../core/JWTMiddleware.php';

class CaregiverController
{
    private $service;

    public function __construct()
    {
        $this->service = new CaregiverService();
    }

    public function getAidants()
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->getAidants($user['id_user']));
    }

    public function getPatients()
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->getPatients($user['id_user']));
    }

    public function getRequests()
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->getRequests($user['id_user']));
    }

    public function acceptRequest($caregiverId, $patientId)
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->acceptRequest($user['id_user'], $caregiverId, $patientId));
    }

    public function updateAccessLevel($caregiverId, $patientId)
    {
        $user = JWTMiddleware::getUserFromToken();
        $data = json_decode(file_get_contents("php://input"), true);
        echo json_encode($this->service->updateAccessLevel($user['id_user'], $caregiverId, $patientId, $data));
    }

    public function rejectRequest($caregiverId, $patientId)
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->rejectRequest($user['id_user'], $caregiverId, $patientId));
    }

    public function removeAccess($caregiverId)
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->removeAccess($user['id_user'], $caregiverId));
    }

    public function requestAccessToUser()
    {
        $user = JWTMiddleware::getUserFromToken();
        $data = json_decode(file_get_contents("php://input"), true);
        echo json_encode($this->service->requestAccessToUser($user['id_user'], $data));
    }

    public function getAccessLevel($patientId)
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->getAccessLevel($user['id_user'], $patientId));
    }
}
