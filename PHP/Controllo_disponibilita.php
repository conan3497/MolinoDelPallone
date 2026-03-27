<?php
// Connessione al DB
$pdo = new PDO("mysql:host=localhost;dbname=prenotazioni_db;charset=utf8mb4", "root", "");

if (isset($_POST['checkin']) && isset($_POST['checkout'])) {
    $in = $_POST['checkin'];
    $out = $_POST['checkout'];

    // Query per vedere quali camere sono occupate in quelle date
    $sql = "SELECT camera FROM richieste_prenotazione 
            WHERE NOT (checkout <= ? OR checkin >= ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$in, $out]);
    $occupate = $stmt->fetchAll(PDO::FETCH_COLUMN);

    // Rispondiamo in formato JSON (facile da leggere per JS)
    echo json_encode($occupate);
}
?>