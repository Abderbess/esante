<?php
header('Content-Type: application/json');

require_once __DIR__ . '/../vendor/autoload.php';
require_once __DIR__ . '/../config/env.php';
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../core/Router.php';

loadEnv();

$router = new Router();

// 🔐 Authentification
$router->add('POST', '/register', 'AuthController@register');
$router->add('GET', '/verify-email', 'AuthController@verifyEmail');
$router->add('POST', '/login', 'AuthController@login');
$router->add('POST', '/forgot-password', 'AuthController@forgotPassword');
$router->add('POST', '/reset-password', 'AuthController@resetPassword');

// 👤 Profil
$router->add('GET', '/me', 'ProfileController@getProfile');
$router->add('PUT', '/update-profile', 'ProfileController@updateProfile');
$router->add('DELETE', '/delete-account', 'ProfileController@deleteAccount');

// 💊 Traitements médicaux
$router->add('GET', '/treatments', 'TreatmentController@getAllTreatments');
$router->add('POST', '/treatments', 'TreatmentController@addTreatment');
$router->add('PUT', '/treatments/(:id)', 'TreatmentController@updateTreatment');
$router->add('DELETE', '/treatments/(:id)', 'TreatmentController@deleteTreatment');
// Aidant / Admin
$router->add('GET', '/treatments/patient/(:id)', 'TreatmentController@getByPatientId');
$router->add('POST', '/treatments/patient/(:id)', 'TreatmentController@addForPatient');

// 📅 Rendez-vous
$router->add('GET', '/appointments', 'AppointmentController@getAllAppointments');
$router->add('POST', '/appointments', 'AppointmentController@addAppointment');
$router->add('DELETE', '/appointments/(:id)', 'AppointmentController@deleteAppointment');
// Aidant / Admin
$router->add('GET', '/appointments/patient/(:id)', 'AppointmentController@getByPatientId');
$router->add('POST', '/appointments/patient/(:id)', 'AppointmentController@addAppointmentForPatient');

// 📊 Tableau de bord du jour
$router->add('GET', '/today', 'TodayController@index');

// 🧾 Dossier médical
$router->add('GET', '/medical-record', 'MedicalRecordController@get');
$router->add('POST', '/medical-record', 'MedicalRecordController@save');
// Aidant / Admin
$router->add('GET', '/medical-record/patient/(:id)', 'MedicalRecordController@getForPatient');
$router->add('POST', '/medical-record/patient/(:id)', 'MedicalRecordController@saveForPatient');

// 📎 Documents médicaux
$router->add('GET', '/medical-documents/(:id)', 'MedicalDocumentController@getAll');
$router->add('POST', '/medical-documents', 'MedicalDocumentController@upload');
$router->add('DELETE', '/medical-documents/(:id)', 'MedicalDocumentController@delete');
// Aidant / Admin
$router->add('GET', '/medical-documents/patient/(:id)', 'MedicalDocumentController@getForPatient');
$router->add('POST', '/medical-documents/patient/(:id)', 'MedicalDocumentController@uploadForPatient');

// 🧑‍🤝‍🧑 Gestion aidants/patients
$router->add('GET', '/caregivers', 'CaregiverController@getAidants');
$router->add('GET', '/patients', 'CaregiverController@getPatients');
$router->add('GET', '/requests', 'CaregiverController@getRequests');
$router->add('POST', '/access', 'CaregiverController@giveAccess');
$router->add('POST', '/access-request', 'CaregiverController@requestAccessToUser');
$router->add('DELETE', '/access/(:caregiverId)/me', 'CaregiverController@removeAccess');
$router->add('PUT', '/access/accept/(:caregiverId)/(:patientId)', 'CaregiverController@acceptRequest');
$router->add('DELETE', '/access/reject/(:caregiverId)/(:patientId)', 'CaregiverController@rejectRequest');
$router->add('PUT', '/access/update/(:caregiverId)/(:patientId)', 'CaregiverController@updateAccessLevel');
$router->add('GET', '/access-level/(:id)', 'CaregiverController@getAccessLevel');

// 🛡️ Administration
$router->add('GET', '/adminlog/(:id)', 'AdminLogController@getByUserId');
$router->add('GET', '/users', 'AdminUserController@getAll');

// 🚀 Exécution
$method = $_SERVER['REQUEST_METHOD'];
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
error_log("📡 URI demandée : " . $uri);
$router->dispatch($method, $uri);
