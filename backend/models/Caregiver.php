<?php
require_once 'User.php';

class Caregiver extends User {
    public function createCaregiver($userId) {
        $stmt = $this->db->prepare("INSERT INTO caregiver (id_user) VALUES (:id_user)");
        return $stmt->execute(['id_user' => $userId]);
    }
    
    public function isCaregiver($userId) {
    $stmt = $this->db->prepare("SELECT 1 FROM caregiver WHERE id_user = ?");
    $stmt->execute([$userId]);
    return $stmt->fetchColumn() ? true : false;
}

}
