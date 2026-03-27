<?php
session_start();
$password_corretta = "Molino2026"; 

if (isset($_POST['login_password'])) {
    if ($_POST['login_password'] === $password_corretta) {
        $_SESSION['admin_loggato'] = true; // CREA LA SESSIONE
        header("Location: Admin.php");
        exit;
    } else {
        $errore = "Password errata!";
    }
}
?>
<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <title>Login Gestionale - Pro Loco</title>
    <link rel="stylesheet" href="../CSS/Login.css"> 
</head>
<body>
<form method="POST">
    <input type="password" name="login_password" placeholder="Inserisci Password">
    <button type="submit">Entra</button>
</form>
</body>
</html>