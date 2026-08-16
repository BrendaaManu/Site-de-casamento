<?php
header('Content-Type: application/json');
require_once __DIR__ . '/config/db.php';

$action = $_GET['action'] ?? '';

switch ($action) {
    // 1. Lista todos os convites (Área dos Noivos)
    case 'get_all':
        $stmt = $pdo->query("SELECT * FROM invites ORDER BY id DESC");
        $invites = $stmt->fetchAll();

        foreach ($invites as &$invite) {
            $stmtGuests = $pdo->prepare("SELECT id, name, confirmed FROM guests WHERE invite_id = ?");
            $stmtGuests->execute([$invite['id']]);
            $invite['guests'] = $stmtGuests->fetchAll();
        }

        echo json_encode($invites);
        break;

    // 2. Busca um convite específico por TOKEN (Link do Convidado)
    case 'get_invite':
        $token = $_GET['token'] ?? '';
        $stmt = $pdo->prepare("SELECT * FROM invites WHERE token = ?");
        $stmt->execute([$token]);
        $invite = $stmt->fetch();

        if ($invite) {
            $stmtGuests = $pdo->prepare("SELECT id, name, confirmed FROM guests WHERE invite_id = ?");
            $stmtGuests->execute([$invite['id']]);
            $invite['guests'] = $stmtGuests->fetchAll();
            echo json_encode(['success' => true, 'invite' => $invite]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Convite não encontrado.']);
        }
        break;

    // 3. Cadastra novo grupo e seus membros (Área dos Noivos)
    case 'create_invite':
        $data = json_decode(file_get_contents('php://input'), true);
        $groupName = trim($data['groupName'] ?? '');
        $guests = $data['guests'] ?? [];

        if (empty($groupName) || empty($guests)) {
            echo json_encode(['success' => false, 'message' => 'Preencha todos os campos.']);
            exit;
        }

        $token = bin2hex(random_bytes(8)); // Gera token único para a URL

        $stmt = $pdo->prepare("INSERT INTO invites (token, group_name) VALUES (?, ?)");
        $stmt->execute([$token, $groupName]);
        $inviteId = $pdo->lastInsertId();

        $stmtGuest = $pdo->prepare("INSERT INTO guests (invite_id, name) VALUES (?, ?)");
        foreach ($guests as $guestName) {
            if (!empty(trim($guestName))) {
                $stmtGuest->execute([$inviteId, trim($guestName)]);
            }
        }

        echo json_encode(['success' => true]);
        break;

    // 4. Salva a Confirmação de Presença (RSVP do Convidado)
    case 'submit_rsvp':
        $data = json_decode(file_get_contents('php://input'), true);
        $responses = $data['responses'] ?? []; // Array com [guest_id => 1 ou 0]

        $stmt = $pdo->prepare("UPDATE guests SET confirmed = ? WHERE id = ?");
        foreach ($responses as $guestId => $confirmed) {
            $stmt->execute([$confirmed ? 1 : 0, $guestId]);
        }

        echo json_encode(['success' => true]);
        break;

    // 5. Deleta um convite (Área dos Noivos)
    case 'delete_invite':
        $id = $_GET['id'] ?? 0;
        $stmt = $pdo->prepare("DELETE FROM invites WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true]);
        break;

    default:
        echo json_encode(['error' => 'Ação inválida']);
        break;
}