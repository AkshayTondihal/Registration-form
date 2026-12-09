<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'errors' => ['name' => 'POST requests only.']]);
    exit;
}

// Read and trim input
function field($key) {
    return isset($_POST[$key]) ? trim((string)$_POST[$key]) : '';
}

$data = [
    'name'    => field('name'),
    'email'   => field('email'),
    'phone'   => field('phone'),
    'dob'     => field('dob'),
    'gender'  => field('gender'),
    'course'  => field('course'),
    'address' => field('address'),
];
$agree = field('agree');

// Server-side validation
$errors = [];

if (mb_strlen($data['name']) < 2 || mb_strlen($data['name']) > 80) {
    $errors['name'] = 'Please enter your full name.';
}
if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Enter a valid email address.';
}
if (!preg_match('/^[0-9]{10}$/', $data['phone'])) {
    $errors['phone'] = 'Enter a 10-digit phone number.';
}
$dob = DateTime::createFromFormat('Y-m-d', $data['dob']);
if (!$dob || $dob->format('Y-m-d') !== $data['dob'] || $dob > new DateTime('today')) {
    $errors['dob'] = 'Enter a valid date of birth.';
}
if (!in_array($data['gender'], ['Female', 'Male', 'Other'], true)) {
    $errors['gender'] = 'Choose an option.';
}
$courses = ['Web Development', 'Data Science', 'Cloud Computing', 'Cyber Security'];
if (!in_array($data['course'], $courses, true)) {
    $errors['course'] = 'Select a course.';
}
if (mb_strlen($data['address']) < 5 || mb_strlen($data['address']) > 300) {
    $errors['address'] = 'Please enter your address.';
}
if ($agree !== '1') {
    $errors['agree'] = 'You must confirm to continue.';
}

if ($errors) {
    echo json_encode(['success' => false, 'errors' => $errors]);
    exit;
}

// Format the date for display, e.g. 05 March 2001
$data['dob'] = $dob->format('d F Y');

// Simple reference number
$ref = 'REG-' . date('Ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 5));

echo json_encode(['success' => true, 'ref' => $ref, 'data' => $data]);
