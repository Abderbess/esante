<?php

require_once __DIR__ . '/../models/Appointment.php';
require_once __DIR__ . '/../models/AdminLog.php';
require_once __DIR__ . '/../core/Database.php';

class AppointmentService
{
    private $db;
    private $appointment;

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
        $this->appointment = new Appointment();
    }

    private function getPatientIdFromUser($userId)
    {
        $stmt = $this->db->prepare("SELECT id_patient FROM patient WHERE id_user = :id_user");
        $stmt->execute(['id_user' => $userId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function getAppointmentsForAuthenticatedPatient($userId)
    {
        $patient = $this->getPatientIdFromUser($userId);
        if (!$patient) {
            http_response_code(403);
            return ['error' => 'Accès interdit'];
        }

        AdminLog::log($userId, "Consultation", "Consultation de ses rendez-vous (ID patient = " . $patient['id_patient'] . ")");
        return $this->appointment->getByPatientId($patient['id_patient']);
    }

    public function getAppointmentsByPatientId($id_patient, $userId)
    {
        AdminLog::log($userId, "Consultation", "Consultation des rendez-vous du patient ID=$id_patient");
        return $this->appointment->getByPatientId($id_patient);
    }

    public function getAppointmentsByUserId($userId)
    {
        $patient = $this->getPatientIdFromUser($userId);
        if (!$patient) {
            http_response_code(404);
            return [];
        }

        return $this->appointment->getByPatientId($patient['id_patient']);
    }

    public function addAppointmentForAuthenticatedPatient($userId, $data)
    {
        $patient = $this->getPatientIdFromUser($userId);

        if (!$patient) {
            http_response_code(403);
            return ['error' => 'Accès interdit'];
        }

        if (!isset($data['date_time'], $data['reason'], $data['doctor'])) {
            http_response_code(400);
            return ['error' => 'Champs requis manquants'];
        }

        $success = $this->appointment->addAppointment(
            $patient['id_patient'],
            $data['date_time'],
            $data['reason'],
            $data['doctor']
        );

        if ($success) {
            AdminLog::log($userId, "Ajout", "Ajout d’un rendez-vous le " . $data['date_time'] . " (patient ID = " . $patient['id_patient'] . ")");
            return ['message' => 'Rendez-vous ajouté'];
        }

        return ['error' => 'Erreur lors de l’ajout'];
    }

    public function addAppointmentForPatient($userId, $id_patient, $data)
    {
        if (!isset($data['date_time'], $data['reason'], $data['doctor'])) {
            http_response_code(400);
            return ['error' => 'Champs requis manquants'];
        }

        $success = $this->appointment->addAppointment(
            $id_patient,
            $data['date_time'],
            $data['reason'],
            $data['doctor']
        );

        if ($success) {
            AdminLog::log($userId, "Ajout", "Ajout rendez-vous pour patient ID=$id_patient à " . $data['date_time']);
            return ['message' => 'Rendez-vous ajouté'];
        }

        return ['error' => 'Erreur lors de l’ajout'];
    }

    public function deleteAppointment($userId, $appointmentId)
    {
        $success = $this->appointment->deleteAppointment($appointmentId);

        if ($success) {
            AdminLog::log($userId, "Suppression", "Suppression du rendez-vous ID=$appointmentId");
            return ['message' => 'Rendez-vous supprimé'];
        }

        return ['error' => 'Échec de la suppression'];
    }
}
