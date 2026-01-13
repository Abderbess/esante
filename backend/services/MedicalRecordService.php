<?php

require_once __DIR__ . '/../models/MedicalRecord.php';
require_once __DIR__ . '/../core/Database.php';

class MedicalRecordService
{
    private function getPatientIdByUserId($userId)
    {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT id_patient FROM patient WHERE id_user = :user_id");
        $stmt->execute(['user_id' => $userId]);
        return $stmt->fetchColumn() ?: null;
    }

    public function getByUserId($userId)
    {
        $patientId = $this->getPatientIdByUserId($userId);
        if (!$patientId) return null;

        return (new MedicalRecord())->getByPatientId($patientId);
    }

    public function getByPatientId($patientId)
    {
        return (new MedicalRecord())->getByPatientId($patientId);
    }

    public function saveForUser($userId, $data)
    {
        $patientId = $this->getPatientIdByUserId($userId);
        if (!$patientId) return false;

        return (new MedicalRecord())->createOrUpdate(
            $patientId,
            $data['medical_history'],
            $data['allergies'],
            $data['past_conditions'],
            $data['blood_group']
        );
    }

    public function saveForPatient($patientId, $data)
    {
        return (new MedicalRecord())->createOrUpdate(
            $patientId,
            $data['medical_history'],
            $data['allergies'],
            $data['past_conditions'],
            $data['blood_group']
        );
    }
}
