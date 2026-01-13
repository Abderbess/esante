<?php

require_once __DIR__ . '/../models/CaregiverPatient.php';
require_once __DIR__ . '/../models/AdminLog.php';
require_once __DIR__ . '/../core/Database.php';

class CaregiverService
{
    private $db;
    private $model;

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
        $this->model = new CaregiverPatient();
    }

    private function getPatientIdByUserId($userId)
    {
        $stmt = $this->db->prepare("SELECT id_patient FROM patient WHERE id_user = ?");
        $stmt->execute([$userId]);
        return $stmt->fetch(PDO::FETCH_ASSOC)['id_patient'] ?? null;
    }

    private function getCaregiverIdByUserId($userId)
    {
        $stmt = $this->db->prepare("SELECT id_caregiver FROM caregiver WHERE id_user = ?");
        $stmt->execute([$userId]);
        return $stmt->fetch(PDO::FETCH_ASSOC)['id_caregiver'] ?? null;
    }

    public function getAidants($userId)
    {
        $patientId = $this->getPatientIdByUserId($userId);
        return $this->model->getAidantsForPatient($patientId);
    }

    public function getPatients($userId)
    {
        $caregiverId = $this->getCaregiverIdByUserId($userId);
        return $this->model->getPatientsForCaregiver($caregiverId);
    }

    public function getRequests($userId)
    {
        $caregiverId = $this->getCaregiverIdByUserId($userId);
        $patientId = $this->getPatientIdByUserId($userId);
        return [
            'asCaregiver' => $this->model->getPendingRequestsFromPatients($caregiverId),
            'asPatient' => $this->model->getPendingRequestsToAidants($patientId)
        ];
    }

    public function acceptRequest($userId, $caregiverId, $patientId)
    {
        $cgId = $this->getCaregiverIdByUserId($userId);
        $ptId = $this->getPatientIdByUserId($userId);

        if ((int)$caregiverId !== (int)$cgId && (int)$patientId !== (int)$ptId) {
            http_response_code(403);
            return ['error' => 'Non autorisé'];
        }

        $this->model->approveRequest($caregiverId, $patientId);
        $this->model->updateAccessLevel($caregiverId, $patientId, 'Read');
        AdminLog::log($userId, 'Modification', "Accès accepté entre patient ID=$patientId et caregiver ID=$caregiverId");

        return ['success' => true];
    }

    public function updateAccessLevel($userId, $caregiverId, $patientId, $data)
    {
        $ptId = $this->getPatientIdByUserId($userId);
        if ((int)$patientId !== (int)$ptId) {
            http_response_code(403);
            return ['error' => 'Non autorisé'];
        }

        $level = in_array($data['access_level'] ?? '', ['Read', 'Write']) ? $data['access_level'] : null;
        if (!$level) {
            http_response_code(400);
            return ['error' => 'Niveau d\'accès invalide'];
        }

        $success = $this->model->updateAccessLevel($caregiverId, $patientId, $level);
        if ($success) {
            AdminLog::log($userId, 'Modification', "Modification niveau d'accès ($level) caregiver ID=$caregiverId ↔ patient ID=$patientId");
        }

        return ['success' => $success];
    }

    public function rejectRequest($userId, $caregiverId, $patientId)
    {
        $cgId = $this->getCaregiverIdByUserId($userId);
        $ptId = $this->getPatientIdByUserId($userId);

        if ((int)$caregiverId !== (int)$cgId && (int)$patientId !== (int)$ptId) {
            http_response_code(403);
            return ['error' => 'Non autorisé'];
        }

        $this->model->removeCaregiver($caregiverId, $patientId);
        AdminLog::log($userId, 'Suppression', "Refus de demande entre patient ID=$patientId et caregiver ID=$caregiverId");

        return ['success' => true];
    }

    public function removeAccess($userId, $caregiverId)
    {
        $patientId = $this->getPatientIdByUserId($userId);
        $success = $this->model->removeCaregiver($caregiverId, $patientId);

        if ($success) {
            AdminLog::log($userId, 'Suppression', "Retrait d'accès du caregiver ID=$caregiverId par patient ID=$patientId");
        }

        return ['success' => $success];
    }

    public function requestAccessToUser($userId, $data)
    {
        if (!isset($data['email'])) {
            http_response_code(400);
            return ['error' => 'Email requis'];
        }

        $accessLevel = in_array($data['access_level'] ?? '', ['Read', 'Write']) ? $data['access_level'] : null;
        $cgId = $this->getCaregiverIdByUserId($userId);
        $ptId = $this->getPatientIdByUserId($userId);

        $stmt = $this->db->prepare("SELECT u.id_user, c.id_caregiver, p.id_patient FROM user u LEFT JOIN caregiver c ON u.id_user = c.id_user LEFT JOIN patient p ON u.id_user = p.id_user WHERE u.email = ?");
        $stmt->execute([$data['email']]);
        $target = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$target) {
            http_response_code(404);
            return ['error' => 'Utilisateur cible introuvable'];
        }

        if ($ptId && $target['id_caregiver']) {
            $success = $this->model->addCaregiver($target['id_caregiver'], $ptId, $accessLevel);
            AdminLog::log($userId, 'Ajout', "Demande d'accès envoyée à caregiver ID=" . $target['id_caregiver']);
            return ['success' => $success, 'from' => 'patient'];
        }

        if ($cgId && $target['id_patient']) {
            $success = $this->model->addCaregiver($cgId, $target['id_patient'], null);
            AdminLog::log($userId, 'Ajout', "Demande d'accès envoyée à patient ID=" . $target['id_patient']);
            return ['success' => $success, 'from' => 'caregiver'];
        }

        http_response_code(403);
        return ['error' => 'Demande non autorisée. Vérifiez les rôles.'];
    }

    public function getAccessLevel($userId, $patientId)
    {
        $stmt = $this->db->prepare("SELECT cp.access_level FROM caregiver_patient cp JOIN caregiver c ON cp.caregiver_id = c.id_caregiver WHERE c.id_user = :user_id AND cp.patient_id = :patient_id");
        $stmt->execute([
            'user_id' => $userId,
            'patient_id' => $patientId
        ]);

        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($result) {
            return ['access_level' => $result['access_level']];
        } else {
            http_response_code(403);
            return ['error' => 'Accès refusé'];
        }
    }
}
