<?php
require_once __DIR__ . '/../core/Database.php';

class Treatment {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getByPatientId($patientId) {
        $stmt = $this->db->prepare("SELECT * FROM treatment WHERE patient_id = :patient_id ORDER BY date_time");
        $stmt->execute(['patient_id' => $patientId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function addTreatment($patientId, $medicineName, $dosage, $duration, $dateTime) {
        $stmt = $this->db->prepare("
            INSERT INTO treatment (patient_id, medicine_name, dosage, duration, date_time)
            VALUES (:patient_id, :medicine_name, :dosage, :duration, :date_time)
        ");
        return $stmt->execute([
            'patient_id' => $patientId,
            'medicine_name' => $medicineName,
            'dosage' => $dosage,
            'duration' => $duration,
            'date_time' => $dateTime
        ]);
    }

    public function updateTreatment($id, $medicineName, $dosage, $duration) {
        $stmt = $this->db->prepare("
            UPDATE treatment
            SET medicine_name = :medicine_name, dosage = :dosage, duration = :duration
            WHERE id_treatment = :id
        ");
        return $stmt->execute([
            'medicine_name' => $medicineName,
            'dosage' => $dosage,
            'duration' => $duration,
            'id' => $id
        ]);
    }

    public function deleteTreatment($id) {
        $stmt = $this->db->prepare("DELETE FROM treatment WHERE id_treatment = :id");
        return $stmt->execute(['id' => $id]);
    }
}
