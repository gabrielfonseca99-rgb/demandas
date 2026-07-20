<?php
// Configurações do Banco de Dados MySQL
$db_host = 'localhost'; // No Hostinger geralmente é localhost
$db_name = 'u123456789_nomedobanco'; // Substitua pelo nome do seu banco de dados
$db_user = 'u123456789_usuario'; // Substitua pelo usuário do seu banco de dados
$db_pass = 'SuaSenhaForte123!'; // Substitua pela senha do seu banco de dados

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

try {
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Connection failed: ' . $e->getMessage()]);
    exit;
}
?>
