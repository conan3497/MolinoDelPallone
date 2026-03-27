<?php
// 1. Configurazione Database
$host = 'localhost';
$db   = 'prenotazioni_db'; 
$user = 'root';       
$pass = '';           

// 2. Configurazione Email
$to_email = "proloco@molinodelpallone.it"; // Metti la tua vera email qui
$subject = "Nuova Richiesta di Prenotazione - Pro Loco Molino del Pallone";

header('Content-Type: application/json');

try {
    // CONNESSIONE AL DATABASE
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // RECUPERO E PULIZIA DATI
    // Prende i dati. Se un dato non c'è, mette uno spazio vuoto ('') di default
    $room    = $_POST['room'] ?? '';
    $name    = $_POST['name'] ?? '';
    // Pulisce l'email rimuovendo caratteri strani per sicurezza
    $email   = filter_var($_POST['email'] ?? '', FILTER_SANITIZE_EMAIL);
    $phone   = $_POST['phone'] ?? '';
    $checkin = $_POST['checkin'] ?? '';
    $checkout= $_POST['checkout'] ?? '';
    $guests  = intval($_POST['guests'] ?? 1);
    $notes   = $_POST['notes'] ?? '';
    $total   = $_POST['total'] ?? '';

        // 2. TRADUZIONE NOME CAMERA
    $nomi_camere = [
    'camera1' => 'Camera 1',
    'camera2' => 'Camera 2',
    'camera3' => 'Camera 3',
    'camera4' => 'Camera 4',
    'camera5' => 'Camera 5',
    'camera6' => 'Camera 6'
    ];

    // Creiamo una variabile con il nome 
    $room = isset($nomi_camere[$room]) ? $nomi_camere[$room] : $room;

    // --- 1. CONTROLLO DISPONIBILITÀ ---

    $checkSql = "SELECT COUNT(*) FROM richiesta_prenotazioni 
                 WHERE camera = :room 
                 AND NOT (checkout <= :checkin OR checkin >= :checkout)";

    $checkStmt = $pdo->prepare($checkSql);
    $checkStmt->execute([
        ':room'    => $room,
        ':checkin' => $checkin,
        ':checkout'=> $checkout
    ]);
    
    $gia_prenotata = $checkStmt->fetchColumn();

    if ($gia_prenotata > 0) {
        echo json_encode([
            'success' => false, 
            'message' => "La camera $room è già occupata dal $checkin al $checkout. Scegli altre date."
        ]);
        exit; 
    }


    // VALIDAZIONE BASE
    if (empty($name) || empty($email) || empty($room)) {
        throw new Exception("Campi obbligatori mancanti");
    }

    // --- A. SALVATAGGIO NEL DATABASE ---
    $sql = "INSERT INTO richiesta_prenotazioni (nome_completo, email, telefono, checkin, checkout, ospiti, camera, prezzo_totale, note) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$name, $email, $phone, $checkin, $checkout, $guests, $room, $total, $notes]);

    // --- B. INVIO EMAIL (Funzionerà solo online, non in locale XAMPP) ---
    $message = "Nuova prenotazione da: $name\nCamera: $room\nPeriodo: $checkin - $checkout\nTotale: $total";
    $headers = "From: noreply@molinodelpallone.it";
    
    // Nota: su XAMPP questa riga darà errore o non farà nulla
    @mail($to_email, $subject, $message, $headers);

    // --- C. SALVATAGGIO SU FILE CSV (BACKUP) ---
    $fp = fopen('prenotazioni.csv', 'a');
    fputcsv($fp, [date('Y-m-d H:i:s'), $name, $email, $room, $checkin, $checkout, $total]);
    fclose($fp);

    // RISPOSTA DI SUCCESSO
    echo json_encode([
        "success" => true, 
        "message" => "Prenotazione salvata nel database e richiesta inviata!"
    ]);

} catch (Exception $e) {
    echo json_encode([
        "success" => false, 
        "message" => "Errore: " . $e->getMessage()
    ]);
}
header('Content-Type: application/json');
echo json_encode([
    'success' => true,
    'message' => 'Richiesta ricevuta correttamente'
]);
exit;
?>