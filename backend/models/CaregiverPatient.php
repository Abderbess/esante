<?php

require_once __DIR__ . '/User.php';

class CaregiverPatient extends User {

    public function getAidantsForPatient($idPatient) {
    $stmt = $this->db->prepare("
        SELECT cp.*, u.first_name, u.last_name, u.email
        FROM caregiver_patient cp
        JOIN caregiver c ON cp.caregiver_id = c.id_caregiver
        JOIN user u ON u.id_user = c.id_user
        WHERE cp.patient_id = ?
    ");
    $stmt->execute([$idPatient]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}


    public function getPatientsForCaregiver($idCaregiver) {
        $stmt = $this->db->prepare("
            SELECT cp.*, u.first_name, u.last_name, u.email
            FROM caregiver_patient cp
            JOIN patient p ON cp.patient_id = p.id_patient
            JOIN user u ON u.id_user = p.id_user
            WHERE cp.caregiver_id = ? AND cp.is_accepted = TRUE
        ");
        $stmt->execute([$idCaregiver]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getPendingRequestsFromPatients($caregiverId) {
        $stmt = $this->db->prepare("
            SELECT cp.*, u.first_name, u.last_name, u.email
            FROM caregiver_patient cp
            JOIN patient p ON cp.patient_id = p.id_patient
            JOIN user u ON u.id_user = p.id_user
            WHERE cp.caregiver_id = ? AND cp.is_accepted = FALSE AND cp.access_level IS NOT NULL
        ");
        $stmt->execute([$caregiverId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getPendingRequestsToAidants($patientId) {
        $stmt = $this->db->prepare("
            SELECT cp.*, u.first_name, u.last_name, u.email
            FROM caregiver_patient cp
            JOIN caregiver c ON cp.caregiver_id = c.id_caregiver
            JOIN user u ON u.id_user = c.id_user
            WHERE cp.patient_id = ? AND cp.is_accepted = FALSE AND cp.access_level IS NULL
        ");
        $stmt->execute([$patientId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function updateAccessLevel($caregiverId, $patientId, $level) {
        $stmt = $this->db->prepare("
            UPDATE caregiver_patient
            SET access_level = ?
            WHERE caregiver_id = ? AND patient_id = ?
        ");
        return $stmt->execute([$level, $caregiverId, $patientId]);
    }

    public function approveRequest($caregiverId, $patientId) {
        $stmt = $this->db->prepare("
            UPDATE caregiver_patient
            SET is_accepted = TRUE
            WHERE caregiver_id = ? AND patient_id = ?
        ");
        return $stmt->execute([$caregiverId, $patientId]);
    }

    public function removeCaregiver($caregiverId, $patientId) {
        $stmt = $this->db->prepare("
            DELETE FROM caregiver_patient
            WHERE caregiver_id = ? AND patient_id = ?
        ");
        return $stmt->execute([$caregiverId, $patientId]);
    }

    public function addCaregiver($caregiverId, $patientId, $accessLevel = null) {
        $stmtCheck = $this->db->prepare("
            SELECT 1 FROM caregiver_patient
            WHERE caregiver_id = ? AND patient_id = ?
        ");
        $stmtCheck->execute([$caregiverId, $patientId]);

        if ($stmtCheck->fetchColumn()) {
            return false;
        }

        $stmt = $this->db->prepare("
            INSERT INTO caregiver_patient (caregiver_id, patient_id, access_level, is_accepted)
            VALUES (?, ?, ?, FALSE)
        ");
        return $stmt->execute([$caregiverId, $patientId, $accessLevel]);
    }
}
