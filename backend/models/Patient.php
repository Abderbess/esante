<?php
require_once 'User.php';

class Patient extends User {
    public function createPatient($userId) {
        $stmt = $this->db->prepare("INSERT INTO patient (id_user) VALUES (:id_user)");
        return $stmt->execute(['id_user' => $userId]);
    }
}
