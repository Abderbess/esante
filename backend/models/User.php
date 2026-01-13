<?php

require_once __DIR__ . '/../core/Database.php';

class User {
    protected $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    
    public function register($data) {
        $sql = "INSERT INTO user (first_name, last_name, email, password, phone, birth_date, email_verified)
                VALUES (:first_name, :last_name, :email, :password, :phone, :birth_date, 0)";
        $stmt = $this->db->prepare($sql);

        $success = $stmt->execute([
            'first_name' => $data['first_name'],
            'last_name'  => $data['last_name'],
            'email'      => $data['email'],
            'password'   => password_hash($data['password'], PASSWORD_BCRYPT),
            'phone'      => $data['phone'],
            'birth_date' => $data['birth_date']
        ]);

        return $success ? $this->db->lastInsertId() : false;
    }

    
    public function getByEmail($email) {
        $stmt = $this->db->prepare("SELECT * FROM user WHERE email = :email");
        $stmt->execute(['email' => $email]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    
    public function getById($id) {
        $stmt = $this->db->prepare("SELECT * FROM user WHERE id_user = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    
    public function verifyEmail($token) {
        $stmt = $this->db->prepare("
            UPDATE user 
            SET email_verified = 1, reset_token = NULL, token_expiration = NULL 
            WHERE reset_token = :token 
              AND token_expiration IS NOT NULL 
              AND token_expiration > NOW()
        ");
        $stmt->execute(['token' => $token]);
        return $stmt->rowCount() > 0;
    }

    
    public function setResetToken($email, $token) {
        $expiration = date("Y-m-d H:i:s", strtotime('+1 hour'));
        $stmt = $this->db->prepare("
            UPDATE user 
            SET reset_token = :token, token_expiration = :expiration 
            WHERE email = :email
        ");
        return $stmt->execute([
            'token' => $token,
            'expiration' => $expiration,
            'email' => $email
        ]);
    }

    
    public function resetPassword($token, $newPassword) {
        $stmt = $this->db->prepare("
            UPDATE user 
            SET password = :password, reset_token = NULL, token_expiration = NULL 
            WHERE reset_token = :token 
              AND token_expiration IS NOT NULL 
              AND token_expiration > NOW()
        ");
        return $stmt->execute([
            'password' => password_hash($newPassword, PASSWORD_BCRYPT),
            'token' => $token
        ]);
    }

    
    public function updateProfile($id, $firstName, $lastName, $phone, $email) {
        $stmt = $this->db->prepare("
            UPDATE user 
            SET first_name = ?, last_name = ?, phone = ?, email = ?
            WHERE id_user = ?
        ");
        return $stmt->execute([$firstName, $lastName, $phone, $email, $id]);
    }

    public function deleteById($id)
{
    $stmt = $this->db->prepare("DELETE FROM user WHERE id_user = ?");
    return $stmt->execute([$id]);
}

    public function getAllUsers()
{
    $stmt = $this->db->prepare("SELECT id_user, first_name, last_name, email FROM user");
    $stmt->execute();
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

    
}
