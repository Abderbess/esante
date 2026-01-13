<?php

require_once __DIR__ . '/../services/TreatmentService.php';
require_once __DIR__ . '/../core/JWTMiddleware.php';

class TreatmentController
{
    private TreatmentService $service;

    public function __construct()
    {
        $this->service = new TreatmentService();
    }

    public function getAllTreatments()
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        echo json_encode($this->service->getAllTreatments($userId));
    }

    public function getByPatientId($id_patient)
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->getByPatientId($id_patient, $user['id_user']));
    }

    public function getByUserId($id_user)
    {
        JWTMiddleware::validateToken();
        echo json_encode($this->service->getByUserId($id_user));
    }

    public function addTreatment()
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        echo json_encode($this->service->addTreatment($userId));
    }

    public function addForPatient($id_patient)
    {
        $user = JWTMiddleware::getUserFromToken();
        echo json_encode($this->service->addForPatient($id_patient, $user['id_user']));
    }

    public function updateTreatment($id)
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        echo json_encode($this->service->updateTreatment($id, $userId));
    }

    public function deleteTreatment($id)
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        echo json_encode($this->service->deleteTreatment($id, $userId));
    }
}
