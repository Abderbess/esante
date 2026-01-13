<?php

require_once __DIR__ . '/../services/MedicalDocumentService.php';
require_once __DIR__ . '/../core/JWTMiddleware.php';

class MedicalDocumentController
{
    private $service;

    public function __construct()
    {
        $this->service = new MedicalDocumentService();
    }

    public function getAll($recordId)
    {
        $user = JWTMiddleware::getUserFromToken();
        $documents = $this->service->getDocumentsByRecord($recordId, $user['id_user']);
        echo json_encode($documents);
    }

    public function getForPatient($patientId)
    {
        $user = JWTMiddleware::getUserFromToken();
        $documents = $this->service->getDocumentsByPatient($patientId, $user['id_user']);

        if ($documents === null) {
            http_response_code(404);
            echo json_encode(['error' => 'Dossier introuvable']);
            return;
        }

        echo json_encode($documents);
    }

    public function upload()
{
    $user = JWTMiddleware::getUserFromToken();

    if (!isset($_POST['record_id'], $_POST['upload_date'], $_FILES['file'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Paramètres manquants']);
        return;
    }

    // 🔐 Validation de la date
    try {
        $uploadDate = (new DateTime($_POST['upload_date']))->format('Y-m-d');
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => 'Date invalide']);
        return;
    }

    $result = $this->service->upload(
        $_POST['record_id'],
        $uploadDate,
        $_FILES['file'],
        $user['id_user']
    );

        if ($result) {
        echo json_encode(['success' => true, 'file' => $result]);
        } else {
        http_response_code(500);
        echo json_encode(['error' => 'Échec de l\'upload']);
        }
    }


    public function uploadForPatient($patientId)
{
    $user = JWTMiddleware::getUserFromToken();

    if (!isset($_POST['upload_date'], $_FILES['file'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Champs manquants']);
        return;
    }

    // 🔐 Validation de la date
    try {
        $uploadDate = (new DateTime($_POST['upload_date']))->format('Y-m-d');
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['error' => 'Date invalide']);
        return;
    }

    $result = $this->service->uploadForPatient(
        $patientId,
        $uploadDate,
        $_FILES['file'],
        $user['id_user']
    );

    if ($result) {
        echo json_encode(['success' => true, 'file' => $result]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Échec de l\'upload']);
    }
    }

    public function delete($id)
    {
        $user = JWTMiddleware::getUserFromToken();
        $success = $this->service->delete($id, $user['id_user']);

        echo json_encode(['success' => $success]);
    }
}
