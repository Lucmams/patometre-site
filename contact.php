<?php
// Formulaire de contact Pâtomètre : envoie le message à contact@patometre.com
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

$TO   = 'contact@patometre.com';
$FROM = 'contact@patometre.com';

function out($ok, $code = 200) { http_response_code($code); echo json_encode(['ok' => $ok]); exit; }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') out(false, 405);

$raw = file_get_contents('php://input', false, null, 0, 20000);
$d = json_decode($raw, true);
if (!is_array($d)) $d = $_POST;

// Piège à robots : champ caché qui doit rester vide
if (!empty($d['website'])) out(true);

$clean = function ($v, $max) {
  $v = trim((string)($v ?? ''));
  $v = str_replace(["\r", "\0"], '', $v);
  return mb_substr($v, 0, $max);
};
$name    = $clean($d['name'] ?? '', 100);
$email   = $clean($d['email'] ?? '', 150);
$subject = $clean($d['subject'] ?? '', 150);
$message = $clean($d['message'] ?? '', 5000);
$lang    = preg_replace('/[^a-z]/', '', strtolower($clean($d['lang'] ?? '', 5)));

if ($name === '' || $subject === '' || $message === '') out(false, 400);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, 400);
// Pas de retour à la ligne dans les en-têtes (anti-injection)
$name = str_replace("\n", ' ', $name);
$subject = str_replace("\n", ' ', $subject);

// Limite simple : 5 messages par heure et par adresse IP
$ip = $_SERVER['REMOTE_ADDR'] ?? 'x';
$f = sys_get_temp_dir() . '/patometre_contact_' . md5($ip);
$hits = array_filter(@json_decode(@file_get_contents($f), true) ?: [], fn($t) => $t > time() - 3600);
if (count($hits) >= 5) out(false, 429);
$hits[] = time();
@file_put_contents($f, json_encode(array_values($hits)));

$body = "Nouveau message depuis le formulaire de contact de patometre.com\n\n"
      . "Nom : $name\nE-mail : $email\nLangue du site : $lang\n\n"
      . "Sujet : $subject\n\n$message\n";

$enc = fn($s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
$headers = [
  'From: ' . $enc('Pâtomètre') . " <$FROM>",
  'Reply-To: ' . $enc($name) . " <$email>",
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
];

$ok = mail($TO, $enc('[Pâtomètre] ' . $subject), $body, implode("\r\n", $headers), '-f' . $FROM);
out($ok, $ok ? 200 : 500);
