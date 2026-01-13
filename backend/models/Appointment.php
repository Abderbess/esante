<?php
require_once __DIR__ . '/../core/Database.php';

class Appointment {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getByPatientId($patientId) {
        $stmt = $this->db->prepare("SELECT * FROM appointment WHERE id_patient = :id_patient ORDER BY date_time DESC");
        $stmt->execute(['id_patient' => $patientId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function addAppointment($patientId, $dateTime, $reason, $doctor) {
        $stmt = $this->db->prepare("
            INSERT INTO appointment (id_patient, date_time, reason, doctor)
            VALUES (:id_patient, :date_time, :reason, :doctor)
        ");
        return $stmt->execute([
            'id_patient' => $patientId,
            'date_time' => $dateTime,
            'reason' => $reason,
            'doctor' => $doctor
        ]);
    }

    public function deleteAppointment($id) {
        $stmt = $this->db->prepare("DELETE FROM appointment WHERE id_appointment = :id");
        return $stmt->execute(['id' => $id]);
    }
}
