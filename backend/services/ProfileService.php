<?php

require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../models/Caregiver.php';
require_once __DIR__ . '/../core/Database.php';

class ProfileService
{
    public function getUserById($id_user)
    {
        return (new User())->getById($id_user);
    }

    public function isCaregiver($id_user)
    {
        return (new Caregiver())->isCaregiver($id_user);
    }

    public function isAdmin($id_user)
    {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT 1 FROM admin WHERE id_user = ?");
        $stmt->execute([$id_user]);
        return $stmt->fetch() ? true : false;
    }

    public function updateProfile($id_user, $firstName, $lastName, $phone, $email)
    {
        return (new User())->updateProfile($id_user, $firstName, $lastName, $phone, $email);
    }

    public function deleteAccount($id_user)
    {
        return (new User())->deleteById($id_user);
    }
}
