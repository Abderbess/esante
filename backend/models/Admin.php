<?php
require_once 'User.php';

class Admin extends User {
    public function createAdmin($userId) {
        $stmt = $this->db->prepare("INSERT INTO admin (id_user) VALUES (:id_user)");
        return $stmt->execute(['id_user' => $userId]);
    }
}
