<?php
require_once __DIR__ . '/../core/Database.php';

class MedicalDocument {
    private $db;

    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }

    public function getByRecordId($recordId) {
        $stmt = $this->db->prepare("SELECT * FROM medicaldocument WHERE record_id = :record_id");
        $stmt->execute(['record_id' => $recordId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function getById($id) {
        $stmt = $this->db->prepare("SELECT * FROM medicaldocument WHERE id = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function addDocument($recordId, $fileName, $fileType, $uploadDate) {
        $stmt = $this->db->prepare("
            INSERT INTO medicaldocument (record_id, file_name, file_type, upload_date)
            VALUES (:record_id, :file_name, :file_type, :upload_date)
        ");
        $stmt->execute([
            'record_id' => $recordId,
            'file_name' => $fileName,
            'file_type' => $fileType,
            'upload_date' => $uploadDate
        ]);
        return $this->db->lastInsertId();
    }

    public function deleteDocument($id) {
        $stmt = $this->db->prepare("DELETE FROM medicaldocument WHERE id = :id");
        return $stmt->execute(['id' => $id]);
    }
}
