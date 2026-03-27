<?php

session_start(); // Controlla se ci sono sessioni attive

// Se NON esiste la sessione 'admin_loggato', rispediscilo al login
if (!isset($_SESSION['admin_loggato']) || $_SESSION['admin_loggato'] !== true) {
    header("Location: Login.php");
    exit;
}

?>
<?php

// --- LOGICA DI ELIMINAZIONE ---
if (isset($_GET['elimina'])) {
    $id_da_cancellare = intval($_GET['elimina']);
    try {
        $pdo = new PDO("mysql:host=localhost;dbname=prenotazioni_db;charset=utf8mb4", "root", "");
        $stmt = $pdo->prepare("DELETE FROM richiesta_prenotazioni WHERE id = ?");
        $stmt->execute([$id_da_cancellare]);
        // Ricarica la pagina per vedere la lista aggiornata
        header("Location: Admin.php"); 
        exit;
    } catch (PDOException $e) {
        die("Errore durante l'eliminazione: " . $e->getMessage());
    }
}
?>

<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <title>Area Riservata Pro Loco</title>

     <link rel="stylesheet" href="../CSS/Admin.css">

    <style>
        body { font-family: sans-serif; background: #f4f4f4; padding: 20px; }
        .container { max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 12px; border: 1px solid #ddd; text-align: left; font-size: 14px; }
        th { background: #2d5a3d; color: white; }
        .btn-delete { background: #ff4d4d; color: white; padding: 5px 10px; text-decoration: none; border-radius: 4px; font-size: 12px; }
        .btn-delete:hover { background: #cc0000; }
        .login-box { text-align: center; margin-top: 100px; }
    </style>
</head>
<body>


    <div class="container">
        <h2>Richieste di Prenotazione</h2>
        <p>Benvenuto nell'area gestionale. <a href="Login.php" style="color: #666;">Esci</a></p>
        
        <table>
            <tr>
                <th>ID</th>
                <th>Ospite</th>
                <th>Contatti</th>
                <th>Dettagli Camera</th>
                <th>Periodo</th>
                <th>Azioni</th>
            </tr>
            <?php
            $pdo = new PDO("mysql:host=localhost;dbname=prenotazioni_db;charset=utf8mb4", "root", "");
            $stmt = $pdo->query("SELECT * FROM richiesta_prenotazioni ORDER BY id DESC");
            while ($row = $stmt->fetch()) {

                // 1. Preparo le date
                 $checkin_it = date("d/m/Y", strtotime($row['checkin']));
                 $checkout_it = date("d/m/Y", strtotime($row['checkout']));
                echo "<tr>
                        <td>{$row['id']}</td>
                        <td><strong>" . htmlspecialchars($row['nome_completo']) . "</strong></td>
                        <td>" . htmlspecialchars($row['email']) . "<br><small>{$row['telefono']}</small></td>
                        <td>" . htmlspecialchars($row['camera']) . "<br><small>Ospiti: {$row['ospiti']}</small></td>
                        <td>In: {$checkin_it}<br>Out: {$checkout_it}</td>
                        <td>
                            <a href='Admin.php?elimina={$row['id']}'
                               class='btn-delete' 
                               onclick='return confirm(\"Sei sicuro di voler eliminare questa prenotazione?\")'>Elimina</a>
                        </td>
                      </tr>";
            }
            ?>
        </table>
    </div>

</body>
</html>