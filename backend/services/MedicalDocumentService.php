<?php

require_once __DIR__ . '/../models/MedicalDocument.php';
require_once __DIR__ . '/../models/MedicalRecord.php';
require_once __DIR__ . '/../models/AdminLog.php';
require_once __DIR__ . '/../core/Database.php';

class MedicalDocumentService
{
    private $documentModel;
    private $recordModel;

    public function __construct()
    {
        $this->documentModel = new MedicalDocument();
        $this->recordModel = new MedicalRecord();
    }

    public function getDocumentsByRecord($recordId, $userId)
    {
        AdminLog::log($userId, "Consultation", "Consultation des documents du dossier ID=$recordId");
        return $this->documentModel->getByRecordId($recordId);
    }

    public function getDocumentsByPatient($patientId, $userId)
    {
        $record = $this->recordModel->getByPatientId($patientId);
        if (!$record || !isset($record['id_record'])) return null;

        AdminLog::log($userId, "Consultation", "Consultation des documents du patient ID=$patientId");
        return $this->documentModel->getByRecordId($record['id_record']);
    }

    public function upload($recordId, $uploadDate, $file, $userId)
    {
        $fileName = $this->saveFile($file);
        if (!$fileName) return null;

        $success = $this->documentModel->addDocument($recordId, $fileName, $file['type'], $uploadDate);
        AdminLog::log($userId, "Ajout", "Ajout du document '$fileName' au dossier ID=$recordId");
        return $success ? $fileName : null;
    }

    public function uploadForPatient($patientId, $uploadDate, $file, $userId)
    {
        $record = $this->recordModel->getByPatientId($patientId);
        if (!$record || !isset($record['id_record'])) return null;

        $fileName = $this->saveFile($file);
        if (!$fileName) return null;

        $success = $this->documentModel->addDocument($record['id_record'], $fileName, $file['type'], $uploadDate);
        if ($success) {
            AdminLog::log($userId, "Ajout", "Ajout document '$fileName' pour patient ID=$patientId");
            return $fileName;
        }

        return null;
    }

    public function delete($documentId, $userId)
    {
        $doc = $this->documentModel->getById($documentId);
        if ($doc && isset($doc['file_name'])) {
            $uploadDir = realpath(__DIR__ . '/../public/uploads');
            $path = $uploadDir . DIRECTORY_SEPARATOR . $doc['file_name'];
            if (file_exists($path)) unlink($path);
        }

        $success = $this->documentModel->deleteDocument($documentId);
        if ($success) {
            AdminLog::log($userId, "Suppression", "Suppression du document ID=$documentId");
        }

        return $success;
    }

    private function saveFile($file)
    {
        $originalName = urldecode(basename($file['name']));
        $fileName = uniqid() . "_" . $originalName;

        $uploadDir = realpath(__DIR__ . '/../public/uploads');
        if (!$uploadDir) {
            mkdir(__DIR__ . '/../public/uploads', 0777, true);
            $uploadDir = realpath(__DIR__ . '/../public/uploads');
        }

        $targetPath = $uploadDir . DIRECTORY_SEPARATOR . $fileName;

        return move_uploaded_file($file['tmp_name'], $targetPath) ? $fileName : null;
    }
}
