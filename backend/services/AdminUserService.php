<?php

require_once __DIR__ . '/../core/Database.php';

class AdminUserService
{
    private $db;

    public function __construct()
    {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getAllUsersWithRoles($adminId)
    {
        // ✅ Vérifie que l'utilisateur appelant est admin
        if (!$this->isAdmin($adminId)) {
            throw new Exception('Accès refusé', 403);
        }

        $sql = "
            SELECT 
                u.id_user,
                u.first_name,
                u.last_name,
                u.email,
                (SELECT id_caregiver FROM caregiver c WHERE c.id_user = u.id_user) AS is_caregiver,
                (SELECT id_patient FROM patient p WHERE p.id_user = u.id_user) AS id_patient
            FROM user u
        ";

        $stmt = $this->db->query($sql);
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($users as &$u) {
            $u['isCaregiver'] = $u['is_caregiver'] !== null;
            $u['is_admin'] = $this->isAdmin($u['id_user']);
            unset($u['is_caregiver']);
        }

        return $users;
    }

    private function isAdmin($id_user)
    {
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM admin WHERE id_user = ?");
        $stmt->execute([$id_user]);
        return $stmt->fetchColumn() > 0;
    }
}
