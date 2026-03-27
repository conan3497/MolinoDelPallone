 // 1. MENU MOBILE TOGGLE (Apertura/Chiusura menu su smartphone)
// Seleziona dal file HTML l'icona hamburger e l'elenco dei link
const menuToggle = document.getElementById('mobile-menu');
const navLinks = document.getElementById('nav-list');

// Rimane "in ascolto" di un click sull'icona hamburger
menuToggle.addEventListener('click', () => {
    // Aggiunge o rimuove la classe "active" ai link (mostrandoli o nascondendoli)
    navLinks.classList.toggle('active');
});

// 2. SCORRIMENTO FLUIDO (Smooth scrolling) E CHIUSURA MENU
// Seleziona tutti i link che iniziano con "#" (che portano a sezioni nella stessa pagina)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault(); // Blocca lo scatto istantaneo di default del browser
        navLinks.classList.remove('active'); // Chiude il menu mobile dopo aver cliccato un link
        
        // Trova la sezione di destinazione collegata al link cliccato
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            // Fa scorrere la pagina fino alla sezione in modo fluido (smooth)
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// 3. ANIMAZIONE ALLO SCROLL (Effetto "Reveal" / Apparizione)
function attivaAnimazione() {
    // Trova tutti gli elementi HTML che hanno la classe "reveal"
    var elementiDaAnimare = document.querySelectorAll(".reveal");

    for (var i = 0; i < elementiDaAnimare.length; i++) {
        var altezzaSchermo = window.innerHeight; // Altezza visibile della finestra del browser
        // Calcola la distanza dell'elemento dal bordo superiore dello schermo
        var distanzaDalBordoAlto = elementiDaAnimare[i].getBoundingClientRect().top;
        var puntoDiAttivazione = 100; // I pixel di anticipo con cui attivare l'animazione

        // Se l'elemento sta entrando nello schermo, aggiunge la classe "active" (che in CSS lo fa apparire)
        if (distanzaDalBordoAlto < altezzaSchermo - puntoDiAttivazione) {
            elementiDaAnimare[i].classList.add("active");
        }
    }
}
// Resta in ascolto di ogni volta che l'utente scorre la pagina per attivare la funzione
window.addEventListener("scroll", attivaAnimazione);
attivaAnimazione(); // Lancia subito la funzione per far apparire gli elementi già visibili appena carichi la pagina

// 4. VALIDAZIONE E INVIO DEL FORM (Modulo Contatti)
// Seleziona il modulo e il box dove scriveremo il messaggio di risultato
const form = document.getElementById('contactForm');
const result = document.getElementById('form-message');

// Cosa fare quando l'utente preme il pulsante "Invia"
form.addEventListener('submit', function(e) {
    e.preventDefault(); // Impedisce alla pagina di ricaricarsi bruscamente
    
    // Raccoglie tutti i dati scritti dall'utente nel form e li converte in formato JSON (un formato standard per inviare dati su internet)
    const formData = new FormData(form);
    const object = Object.fromEntries(formData);
    const json = JSON.stringify(object);

    // Mostra subito all'utente che l'invio è in corso
    result.style.display = "block";
    result.textContent = "Invio in corso...";
    result.style.backgroundColor = "#e8f5e9";

    // Invia i dati al server di Web3Forms tramite "fetch"
    fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: json
    })
    .then(async (response) => {
        // Se la richiesta va a buon fine (status 200 = OK)
        if (response.status == 200) {
            result.textContent = "Grazie! Il tuo messaggio è stato inviato correttamente.";
            result.style.backgroundColor = "#c8e6c9"; // Sfondo verde chiaro
            result.style.color = "#2d5a3d";
            form.reset(); // Svuota i campi del form così l'utente sa che ha finito
        } else {
            // Se c'è un errore lato server
            result.textContent = "Ops! Qualcosa è andato storto.";
            result.style.backgroundColor = "#ffcdd2"; // Sfondo rosso chiaro
        }
    })
    .catch(error => {
        // Se c'è un errore di connessione (es. niente internet)
        result.textContent = "Errore di connessione.";
        result.style.backgroundColor = "#ffcdd2";
    });
});