<?php
use PHPUnit\Framework\TestCase;

class TreatmentControllerTest extends TestCase
{
    // ✅ URL de ton backend (correspond à APP_URL)
    private $baseUrl = 'http://192.168.1.4:8000';
    private $jwtToken = ''; // ➜ Mets un JWT valide ici pour tes tests

    // ➜ Sauvegarde le dernier code HTTP
    private $lastHttpCode;

    /**
     * Avant chaque test : initialiser le token JWT
     */
    protected function setUp(): void
    {
        $this->jwtToken = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpZF91c2VyIjo0MSwiZW1haWwiOiJpbHllc21hbmFpMjBAZ21haWwuY29tIiwiZXhwIjoxNzQ4Nzg1NjkyfQ.ikZf3XXaitMKgYH2QVJcUH9tRsFiG92CBFpfGGe6xF8';
    }

    /**
     * Test : Vérifie que getAllTreatments renvoie du JSON
     */
    public function testGetAllTreatmentsReturnsJson()
    {
        $response = $this->callApi('/treatments', 'GET');

        echo "\nResponse: $response\n";
        echo "HTTP Code: {$this->lastHttpCode}\n";

        $this->assertEquals(200, $this->lastHttpCode);
        $this->assertJson($response, "La réponse n'est pas un JSON valide");
    }

    /**
     * Test : Ajout de traitement avec champs manquants ➜ doit renvoyer 400
     */
    public function testAddTreatmentMissingFields()
    {
        $data = []; // Champs manquants
        $response = $this->callApi('/treatments', 'POST', $data);

        echo "\nResponse: $response\n";
        echo "HTTP Code: {$this->lastHttpCode}\n";

        $decoded = json_decode($response, true);
        $this->assertEquals(400, $this->lastHttpCode);
        $this->assertArrayHasKey('error', $decoded);
    }

    /**
     * Test : Ajout réel de traitement (exemple fictif)
     */
    public function testAddTreatmentSuccess()
    {
        $data = [
            'medicine_name' => 'Paracétamol',
            'dosage' => '1 comprimé',
            'duration_days' => 1,
            'start_date_time' => date('Y-m-d') . ' 08:00:00',
            'custom_times' => ['08:00']
        ];

        $response = $this->callApi('/treatments', 'POST', $data);

        echo "\nResponse: $response\n";
        echo "HTTP Code: {$this->lastHttpCode}\n";

        $decoded = json_decode($response, true);
        $this->assertEquals(200, $this->lastHttpCode);
        $this->assertArrayHasKey('message', $decoded);
        $this->assertStringContainsString('traitements enregistrés', strtolower($decoded['message']));
    }

    /**
     * Test : Suppression de traitement (id fictif qui n’existe pas)
     */
    public function testDeleteTreatmentNotFound()
    {
        $response = $this->callApi('/treatments/999999', 'DELETE');

        echo "\nResponse: $response\n";
        echo "HTTP Code: {$this->lastHttpCode}\n";

        $decoded = json_decode($response, true);

        $this->assertEquals(200, $this->lastHttpCode);
        // ➜ Vérifie que la réponse contient toujours un "message", même si l’id n’existe pas
        $this->assertArrayHasKey('message', $decoded);
        $this->assertEquals('Traitement supprimé', $decoded['message']);
    }

    /**
     * ➜ Méthode utilitaire pour appeler ton API (GET, POST, DELETE…)
     */
    private function callApi($endpoint, $method, $data = [])
    {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $this->baseUrl . $endpoint);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);

        $headers = ['Content-Type: application/json'];
        if ($this->jwtToken) {
            $headers[] = "Authorization: Bearer {$this->jwtToken}";
        }
        curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

        if ($method === 'POST' || $method === 'PUT') {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        }

        $response = curl_exec($ch);
        $this->lastHttpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        return $response;
    }
}
