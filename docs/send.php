<?php
/**
 * УНІЛАВ — form handler for PHP hosting.
 * Receives POST from site forms and e-mails the request to the office.
 * Responds with JSON: {"ok": true} or {"ok": false, "error": "..."}.
 */
declare(strict_types=1);

const RECIPIENT = 'office.unilaw@gmail.com';
const FROM      = 'no-reply@unilaw.com.ua';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(bool $ok, string $error = '', int $code = 200): void {
    http_response_code($code);
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $error], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respond(false, 'Method not allowed', 405);
}

// Honeypot: bots fill every field.
if (!empty($_POST['website'])) {
    respond(true);
}

$clean = static function (string $key, int $max = 500): string {
    $v = trim((string)($_POST[$key] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr(strip_tags($v), 0, $max);
};
$oneLine = static fn(string $v): string => preg_replace('/[\n\t]+/', ' ', $v);

$name    = $oneLine($clean('name', 120));
$phone   = $oneLine($clean('phone', 40));
$email   = $oneLine($clean('email', 160));
$subject = $oneLine($clean('subject', 200));
$message = $clean('message', 4000);
$page    = $oneLine($clean('url', 300));

if (mb_strlen($name) < 2) {
    respond(false, 'Вкажіть ім’я', 422);
}
if (strlen(preg_replace('/\D/', '', $phone)) < 10) {
    respond(false, 'Вкажіть коректний номер телефону', 422);
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Перевірте email', 422);
}

$lines = [
    'Нова заявка з сайту unilaw.com.ua',
    '',
    'Ім’я: ' . $name,
    'Телефон: ' . $phone,
];
if ($email !== '')   { $lines[] = 'Email: ' . $email; }
if ($subject !== '') { $lines[] = 'Тема: ' . $subject; }
if ($message !== '') { $lines[] = ''; $lines[] = 'Повідомлення:'; $lines[] = $message; }
$lines[] = '';
$lines[] = 'Сторінка: ' . $page;
$lines[] = 'Час: ' . date('Y-m-d H:i:s');

$mailSubject = '=?UTF-8?B?' . base64_encode('Заявка з сайту: ' . $name) . '?=';
$headers = [
    'From: УНІЛАВ <' . FROM . '>',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];
if ($email !== '') {
    $headers[] = 'Reply-To: ' . $email;
}

$sent = @mail(RECIPIENT, $mailSubject, implode("\n", $lines), implode("\r\n", $headers));
$sent ? respond(true) : respond(false, 'Mail error', 500);
