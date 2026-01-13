<?php
require_once __DIR__ . '/../vendor/autoload.php';

function getMongoCollection($collectionName = 'adminlog') {
    try {
        $client = new MongoDB\Client("mongodb://localhost:27017");
        $db = $client->selectDatabase('esante');
        return $db->selectCollection($collectionName);
    } catch (Exception $e) {
        error_log("Erreur MongoDB : " . $e->getMessage());
        return null;
    }
}
