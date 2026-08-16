<?php
header('Content-Type: application/json');

$host = 'localhost';
$dbname = 'casamento_db';
$user = 'root';
$pass = ''; // Altere para a sua senha do MySQL

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Falha na conexão com o banco.']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

// 1. CONVIDADO: Salvar nova mensagem no Banco
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $author = trim($data['author'] ?? '');
    $message = trim($data['message'] ?? '');
    $token = trim($data['token'] ?? '');

    if (empty($author) || empty($message)) {
        echo json_encode(['success' => false, 'message' => 'Preencha o nome e a mensagem.']);
        exit;
    }

    $invite_id = null;
    if (!empty($token)) {
        $stmt = $pdo->prepare("SELECT id FROM invites WHERE token = ?");
        $stmt->execute([$token]);
        $invite = $stmt->fetch();
        if ($invite) $invite_id = $invite['id'];
    }

    $stmt = $pdo->prepare("INSERT INTO messages (invite_id, author, message) VALUES (?, ?, ?)");
    $stmt->execute([$invite_id, $author, $message]);
    $messageId = $pdo->lastInsertId();

    echo json_encode(['success' => true, 'id' => $messageId]);
    exit;
}

// 2. CONVIDADO: Cancelar/Excluir mensagem enviada
if ($method === 'DELETE' || (isset($_GET['action']) && $_GET['action'] === 'delete')) {
    $id = intval($_GET['id'] ?? 0);
    
    if ($id > 0) {
        $stmt = $pdo->prepare("DELETE FROM messages WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'message' => 'ID de mensagem inválido.']);
    }
    exit;
}

// 3. NOIVOS: Ler todas as mensagens gravadas
if ($method === 'GET') {
    $stmt = $pdo->query("SELECT id, author, message, DATE_FORMAT(created_at, '%d/%m/%Y às %H:%i') as date FROM messages ORDER BY created_at DESC");
    $messages = $stmt->fetchAll();

    echo json_encode(['success' => true, 'data' => $messages]);
    exit;
}