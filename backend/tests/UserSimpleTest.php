<?php
use PHPUnit\Framework\TestCase;

class UserSimpleTest extends TestCase
{
    private $baseUrl = 'http://192.168.1.4:8000';
    private $jwtToken = '';
    private $lastHttpCode;

    private $email = 'efreilearningxp@gmail.com';
    private $password = 'test';

    public function testRegister()
    {
    $email = 'simpletest_' . uniqid() . '@example.com'; 

    $data = [
        'first_name' => 'Test',
        'last_name' => 'Simple',
        'email' => $email,
        'password' => 'Password@123',
        'phone' => '0600000000',
        'birth_date' => '1995-01-01',
        'type' => 'patient'
    ];

    $response = $this->callApi('/register', 'POST', $data);
    $decoded = json_decode($response, true);

    $this->assertEquals(200, $this->lastHttpCode);
    $this->assertArrayHasKey('message', $decoded);
    }
    public function testLogin()
    {
        $data = [
            'email' => $this->email,
            'password' => $this->password
        ];

        $response = $this->callApi('/login', 'POST', $data);
        $decoded = json_decode($response, true);

        $this->assertEquals(200, $this->lastHttpCode);
        $this->assertArrayHasKey('token', $decoded);
        $this->jwtToken = $decoded['token'];
    }

    private function callApi($endpoint, $method, $data = [])
    {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $this->baseUrl . $endpoint);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);

        if (in_array($method, ['POST', 'PUT'])) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        }

        $response = curl_exec($ch);
        $this->lastHttpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return $response;
    }
}
