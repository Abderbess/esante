<?php
require_once __DIR__ . '/../core/Database.php';

class MedicalRecord {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getByPatientId($patientId) {
        $stmt = $this->db->prepare("SELECT * FROM medicalrecord WHERE patient_id = :patient_id");
        $stmt->execute(['patient_id' => $patientId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function createOrUpdate($patientId, $history, $allergies, $pastConditions, $bloodGroup) {
        $existing = $this->getByPatientId($patientId);
        if ($existing) {
            $stmt = $this->db->prepare("
                UPDATE medicalrecord
                SET medical_history = :history,
                    allergies = :allergies,
                    past_conditions = :past,
                    blood_group = :blood_group
                WHERE patient_id = :patient_id
            ");
            $stmt->execute([
                'patient_id' => $patientId,
                'history' => $history,
                'allergies' => $allergies,
                'past' => $pastConditions,
                'blood_group' => $bloodGroup
            ]);
            return $this->getByPatientId($patientId);
        } else {
            $stmt = $this->db->prepare("
                INSERT INTO medicalrecord (patient_id, medical_history, allergies, past_conditions, blood_group)
                VALUES (:patient_id, :history, :allergies, :past, :blood_group)
            ");
            $stmt->execute([
                'patient_id' => $patientId,
                'history' => $history,
                'allergies' => $allergies,
                'past' => $pastConditions,
                'blood_group' => $bloodGroup
            ]);
            return $this->getByPatientId($patientId);
        }
    }
}
