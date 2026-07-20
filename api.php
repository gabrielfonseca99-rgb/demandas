<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$host = 'localhost'; // Troque pelo host do seu banco de dados
$db   = 'seu_banco_de_dados'; // Troque pelo nome do banco
$user = 'seu_usuario'; // Troque pelo usuário
$pass = 'sua_senha'; // Troque pela senha
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit();
}

// Cria tabela de armazenamento genérico caso não exista
$pdo->exec("CREATE TABLE IF NOT EXISTS app_state (
    entity_name VARCHAR(50) PRIMARY KEY,
    json_data LONGTEXT
)");

$endpoint = $_GET['endpoint'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare("SELECT json_data FROM app_state WHERE entity_name = ?");
    $stmt->execute([$endpoint]);
    $row = $stmt->fetch();
    if ($row) {
        echo $row['json_data'];
    } else {
        echo json_encode([]);
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    if ($input) {
        $stmt = $pdo->prepare("INSERT INTO app_state (entity_name, json_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE json_data = ?");
        $stmt->execute([$endpoint, $input, $input]);
        echo json_encode(['success' => true]);
    } else {
        http_response_code(400);
        echo json_encode(['error' => 'No data provided']);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
}
