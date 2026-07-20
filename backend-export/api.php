<?php
require_once 'config.php';

$request_method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// Função para retornar JSON
function sendResponse($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

// Lendo o corpo da requisição POST/PUT
$input = json_decode(file_get_contents('php://input'), true);

switch ($action) {
    // ---- MARCAS (BRANDS) ----
    case 'get_brands':
        $stmt = $pdo->query("SELECT * FROM brands");
        sendResponse($stmt->fetchAll());
        break;

    // ---- PROJETOS (PROJECTS & FOLDERS) ----
    case 'get_projects':
        $stmt = $pdo->query("SELECT * FROM projects");
        sendResponse($stmt->fetchAll());
        break;

    case 'create_project':
        $stmt = $pdo->prepare("INSERT INTO projects (id, name, type, parent_id, description, leader, brand_id, drive_folder_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $input['id'], $input['name'], $input['type'], $input['parent_id'], 
            $input['description'], $input['leader'], $input['brand_id'], $input['drive_folder_url']
        ]);
        sendResponse(['success' => true]);
        break;

    case 'update_project':
        $stmt = $pdo->prepare("UPDATE projects SET parent_id = ?, name = ?, is_favorite = ?, drive_folder_url = ? WHERE id = ?");
        $stmt->execute([
            $input['parent_id'], $input['name'], $input['is_favorite'], $input['drive_folder_url'], $input['id']
        ]);
        sendResponse(['success' => true]);
        break;

    // ---- CARTÕES / TAREFAS (CARDS & SUBTASKS) ----
    case 'get_cards':
        $stmt = $pdo->query("SELECT * FROM cards");
        $cards = $stmt->fetchAll();
        // Buscar assignees
        $stmtAssign = $pdo->query("SELECT card_id, user_name FROM card_assignees");
        $assignees = $stmtAssign->fetchAll();
        
        $assigneeMap = [];
        foreach ($assignees as $a) {
            $assigneeMap[$a['card_id']][] = $a['user_name'];
        }

        foreach ($cards as &$card) {
            $card['assignedTo'] = $assigneeMap[$card['id']] ?? [];
        }
        sendResponse($cards);
        break;

    case 'create_card':
        $stmt = $pdo->prepare("INSERT INTO cards (id, brand_id, project_id, parent_task_id, title, theme, stage) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $input['id'], $input['brand_id'], $input['project_id'], $input['parent_task_id'], 
            $input['title'], $input['theme'], $input['stage']
        ]);
        sendResponse(['success' => true]);
        break;

    case 'update_card':
        $stmt = $pdo->prepare("UPDATE cards SET stage = ?, title = ?, description = ?, due_date = ?, docs_url = ? WHERE id = ?");
        $stmt->execute([
            $input['stage'], $input['title'], $input['description'], $input['due_date'], $input['docs_url'], $input['id']
        ]);
        sendResponse(['success' => true]);
        break;

    case 'delete_card':
        $stmt = $pdo->prepare("DELETE FROM cards WHERE id = ?");
        $stmt->execute([$input['id']]);
        sendResponse(['success' => true]);
        break;

    default:
        sendResponse(['error' => 'Invalid action'], 400);
}
?>
