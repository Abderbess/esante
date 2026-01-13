<?php

require_once __DIR__ . '/../models/Treatment.php';
require_once __DIR__ . '/../models/AdminLog.php';
require_once __DIR__ . '/../core/Database.php';

class TreatmentService
{
    private function getPatientId($userId)
    {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT id_patient FROM patient WHERE id_user = :id_user");
        $stmt->execute(['id_user' => $userId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function getAllTreatments($userId)
    {
        $patient = $this->getPatientId($userId);
        if (!$patient) {
            http_response_code(403);
            return ['error' => 'Accès interdit.'];
        }

        $treatments = (new Treatment())->getByPatientId($patient['id_patient']);
        AdminLog::log($userId, "Consultation", "Consultation de ses traitements (patient ID=" . $patient['id_patient'] . ")");
        return $treatments;
    }

    public function getByPatientId($id_patient, $userId)
    {
        $treatments = (new Treatment())->getByPatientId($id_patient);
        AdminLog::log($userId, "Consultation", "Consultation des traitements du patient ID=$id_patient");
        return $treatments;
    }

    public function getByUserId($id_user)
    {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT id_patient FROM patient WHERE id_user = ?");
        $stmt->execute([$id_user]);
        $patient = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$patient) {
            http_response_code(404);
            return [];
        }

        return (new Treatment())->getByPatientId($patient['id_patient']);
    }

    public function addTreatment($userId)
    {
        $patient = $this->getPatientId($userId);
        if (!$patient) {
            http_response_code(403);
            return ['error' => 'Accès interdit.'];
        }

        return $this->handleAddTreatment($patient['id_patient'], $userId);
    }

    public function addForPatient($id_patient, $userId)
    {
        return $this->handleAddTreatment($id_patient, $userId);
    }

    private function handleAddTreatment($patientId, $userId)
    {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['medicine_name'], $data['dosage'], $data['duration_days'], $data['start_date_time'])) {
            http_response_code(400);
            return ['error' => 'Champs requis manquants'];
        }

        $medicineName = $data['medicine_name'];
        $dosage = $data['dosage'];
        $durationDays = (int)$data['duration_days'];
        $startDate = new DateTime($data['start_date_time']);
        $customTimes = isset($data['custom_times']) && is_array($data['custom_times']) ? $data['custom_times'] : null;

        if (!$customTimes) {
            $timesPerDay = 1;
            if (preg_match('/(\d+)/', $dosage, $matches)) {
                $timesPerDay = min(3, max(1, (int)$matches[1]));
            }

            switch ($timesPerDay) {
                case 1: $customTimes = ['08:00']; break;
                case 2: $customTimes = ['08:00', '20:00']; break;
                case 3: $customTimes = ['08:00', '14:00', '20:00']; break;
            }
        }

        $successCount = 0;
        foreach (range(0, $durationDays - 1) as $i) {
            foreach ($customTimes as $time) {
                $date = clone $startDate;
                $date->modify("+$i days");
                $dateTime = $date->format("Y-m-d") . " " . $time . ":00";

                $success = (new Treatment())->addTreatment(
                    $patientId,
                    $medicineName,
                    $dosage,
                    $durationDays . ' jours',
                    $dateTime
                );

                if ($success) $successCount++;
            }
        }

        AdminLog::log($userId, "Ajout", "Ajout de traitement ($medicineName) pour patient ID=$patientId sur $durationDays jours");

        return ['message' => "$successCount traitements enregistrés pour le patient $patientId"];
    }

    public function updateTreatment($id, $userId)
    {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!isset($data['medicine_name'], $data['dosage'], $data['duration'])) {
            http_response_code(400);
            return ['error' => 'Champs requis manquants'];
        }

        $success = (new Treatment())->updateTreatment($id, $data['medicine_name'], $data['dosage'], $data['duration']);
        if ($success) {
            AdminLog::log($userId, "Modification", "Modification du traitement ID=$id");
            return ['message' => 'Traitement mis à jour'];
        }

        return ['error' => 'Échec de la mise à jour'];
    }

    public function deleteTreatment($id, $userId)
    {
        $success = (new Treatment())->deleteTreatment($id);
        if ($success) {
            AdminLog::log($userId, "Suppression", "Suppression du traitement ID=$id");
            return ['message' => 'Traitement supprimé'];
        }

        return ['error' => 'Échec de la suppression'];
    }
}
