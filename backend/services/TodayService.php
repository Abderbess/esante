<?php

require_once __DIR__ . '/../core/Database.php';

class TodayService {
    public function getTodayData($userId) {
        $db = Database::getInstance()->getConnection();

        // 🔎 Récupération de l'ID patient
        $stmt = $db->prepare("SELECT id_patient FROM patient WHERE id_user = :id_user");
        $stmt->execute(['id_user' => $userId]);
        $patient = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$patient) {
            return ['error' => 'Patient introuvable', 'status' => 403];
        }

        $id_patient = $patient['id_patient'];
        $today = date('Y-m-d');

        // 💊 Médicaments du jour
        $stmt = $db->prepare("
            SELECT TIME_FORMAT(t.date_time, '%H:%i') AS time, t.medicine_name AS name
            FROM treatment t
            WHERE t.patient_id = :id_patient AND DATE(t.date_time) = :today
            ORDER BY t.date_time
        ");
        $stmt->execute(['id_patient' => $id_patient, 'today' => $today]);
        $medications = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // 🩺 Rendez-vous du jour
        $stmt = $db->prepare("
            SELECT TIME_FORMAT(a.date_time, '%H:%i') AS time, a.doctor AS doctor
            FROM appointment a
            WHERE a.id_patient = :id_patient AND DATE(a.date_time) = :today
            ORDER BY a.date_time
        ");
        $stmt->execute(['id_patient' => $id_patient, 'today' => $today]);
        $appointments = $stmt->fetchAll(PDO::FETCH_ASSOC);

        return [
            'medications' => $medications,
            'appointments' => $appointments
        ];
    }
}
