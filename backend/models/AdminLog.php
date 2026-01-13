<?php

require_once __DIR__ . '/../core/mongo.php';

class AdminLog
{
    public static function getCollection()
    {
        return getMongoCollection();
    }

    public static function log($userId, $action, $details = '')
    {
        $collection = self::getCollection();
        if (!$collection) {
            error_log(" MongoDB non disponible pour les logs.");
            return;
        }

        $log = [
            'user_id' => (int)$userId,
            'action' => $action,
            'details' => $details,
            'timestamp' => new MongoDB\BSON\UTCDateTime()

        ];

        $collection->insertOne($log);
    }

    public static function getLogsByUser($userId)
    {
        $collection = self::getCollection();
        return $collection->find(['user_id' => (int)$userId])->toArray();
    }

    public static function getAllLogs()
    {
        $collection = self::getCollection();
        return $collection->find()->toArray();
    }
}
