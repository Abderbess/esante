<?php

require_once __DIR__ . '/../core/JWTMiddleware.php';
require_once __DIR__ . '/../services/AppointmentService.php';

class AppointmentController
{
    private $service;

    public function __construct()
    {
        $this->service = new AppointmentService();
    }

    public function getAllAppointments()
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        echo json_encode($this->service->getAppointmentsForAuthenticatedPatient($userId));
    }

    public function getByPatientId($id_patient)
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        echo json_encode($this->service->getAppointmentsByPatientId($id_patient, $userId));
    }

    public function getByUserId($id_user)
    {
        JWTMiddleware::validateToken();
        echo json_encode($this->service->getAppointmentsByUserId($id_user));
    }

    public function addAppointment()
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        $data = json_decode(file_get_contents("php://input"), true);
        echo json_encode($this->service->addAppointmentForAuthenticatedPatient($userId, $data));
    }

    public function addAppointmentForPatient($id_patient)
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        $data = json_decode(file_get_contents("php://input"), true);
        echo json_encode($this->service->addAppointmentForPatient($userId, $id_patient, $data));
    }

    public function deleteAppointment($id)
    {
        $userId = JWTMiddleware::getUserFromToken()['id_user'];
        echo json_encode($this->service->deleteAppointment($userId, $id));
    }
}
