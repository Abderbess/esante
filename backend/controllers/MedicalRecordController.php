<?php

require_once __DIR__ . '/../services/MedicalRecordService.php';
require_once __DIR__ . '/../core/JWTMiddleware.php';

class MedicalRecordController
{
    private $service;

    public function __construct()
    {
        $this->service = new MedicalRecordService();
    }

    public function get()
    {
        $user = JWTMiddleware::getUserFromToken();
        $record = $this->service->getByUserId($user['id_user']);

        if ($record === null) {
            http_response_code(403);
            echo json_encode(['error' => 'Patient introuvable']);
            return;
        }

        echo json_encode($record);
    }

    public function save()
    {
        $user = JWTMiddleware::getUserFromToken();
        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['medical_history'], $data['allergies'], $data['past_conditions'], $data['blood_group'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Champs requis manquants']);
            return;
        }

        $success = $this->service->saveForUser($user['id_user'], $data);

        echo json_encode($success ? ['message' => 'Dossier médical enregistré'] : ['error' => 'Échec']);
    }

    public function getForPatient($patientId)
    {
        JWTMiddleware::validateToken();
        $record = $this->service->getByPatientId($patientId);
        echo json_encode($record ?: []);
    }

    public function saveForPatient($patientId)
    {
        JWTMiddleware::validateToken();

        $data = json_decode(file_get_contents("php://input"), true);

        if (!isset($data['medical_history'], $data['allergies'], $data['past_conditions'], $data['blood_group'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Champs requis manquants']);
            return;
        }

        $success = $this->service->saveForPatient($patientId, $data);
        echo json_encode($success ? ['message' => 'Dossier mis à jour'] : ['error' => 'Échec']);
    }
}
