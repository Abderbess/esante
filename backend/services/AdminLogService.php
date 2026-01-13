<?php

require_once __DIR__ . '/../models/AdminLog.php';

class AdminLogService
{
    public function getLogsByUserId($userId)
    {
        $collection = AdminLog::getCollection();
        if (!$collection) {
            throw new Exception('Connexion à MongoDB échouée');
        }

        $cursor = $collection->find(
            ['user_id' => (int)$userId],
            ['sort' => ['timestamp' => -1]]
        );

        $results = [];
        foreach ($cursor as $doc) {
            $results[] = [
                'timestamp' => $doc['timestamp']->toDateTime()->setTimezone(new DateTimeZone('Europe/Paris'))->format('Y-m-d H:i:s'),
                'action' => $doc['action'],
                'details' => $doc['details']
            ];
        }

        return $results;
    }
}
