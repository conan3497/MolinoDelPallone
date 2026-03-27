let selectedRoomType = null;
let selectedRoomPrice = 0;

// === NUOVA FUNZIONE: GESTISCE LA SELEZIONE VISIVA (SPUNTA) ===
function updateRoomSelectionVisuals(clickedButton) {
    // 1. Reset di TUTTI i pulsanti "Seleziona"
    const allButtons = document.querySelectorAll('.select-room-btn');
    allButtons.forEach(btn => {
        btn.classList.remove('selected'); // Rimuove la classe speciale
        btn.textContent = 'Seleziona';    // Ripristina il testo originale
    });

    // 2. Applica lo stile al pulsante appena cliccato
    if (clickedButton) {
        clickedButton.classList.add('selected'); // Aggiunge la classe speciale
        clickedButton.textContent = '✓ Selezionata'; // Cambia il testo
    }
}

// Funzione principale per selezionare la camera (chiamata dai bottoni HTML)
function selectRoom(roomType, price, event) {
    // Impedisce comportamenti predefiniti del browser
    if (event) event.preventDefault();

    selectedRoomType = roomType;
    selectedRoomPrice = price;

    document.querySelectorAll('.select-room-btn').forEach(btn => {
        btn.textContent = 'Seleziona';
        btn.style.backgroundColor = ""; 
    });

    const clickedBtn = event ? event.currentTarget : null;
    if (clickedBtn) {
        clickedBtn.textContent = '✓ Selezionata';
        clickedBtn.style.backgroundColor = "#28a745"; // Verde
        clickedBtn.style.color = "white";
    }

    console.log("Camera selezionata:", roomType, "Prezzo:", price); // Debug

    // --- Gestione Visiva (Spunta) ---
    updateRoomSelectionVisuals(clickedBtn);
    // ---------------------------------

    // Aggiorna il riepilogo nel form
    const roomNames = {
        'camera1': 'Camera 1',
        'camera2': 'Camera 2',
        'camera3': 'Camera 3',
        'camera4': 'Camera 4',
        'camera5': 'Camera 5',
        'camera6': 'Camera 6'
    };
    
    document.getElementById('selectedRoom').textContent = roomNames[roomType] || roomType;
    document.getElementById('pricePerNight').textContent = '€' + price;
    
    // Ricalcola il totale se le date sono già inserite
    calculateTotal();
} // <-- ATTENZIONE: Questa parentesi mancava/era messa male nel tuo codice!


// Funzione per calcolare il totale in base alle notti
function calculateTotal() {
    const checkin = document.getElementById('checkin').value;
    const checkout = document.getElementById('checkout').value;
    const guests = parseInt(document.getElementById('guests').value) || 1; // Prende il numero ospiti

    if (checkin && checkout && selectedRoomPrice > 0) {
        const start = new Date(checkin);
        const end = new Date(checkout);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays > 0) {
            // CALCOLO: Prezzo Base + (10€ * (Ospiti - 1)) per ogni notte
            // Se c'è 1 persona, il supplemento è 0.
            const extraPerGuest = 10; 
            const dailySupplement = (guests - 1) * extraPerGuest;
            const finalPricePerNight = selectedRoomPrice + dailySupplement;
            const total = diffDays * finalPricePerNight;

            document.getElementById('nights').textContent = diffDays;
            document.getElementById('pricePerNight').textContent = '€' + finalPricePerNight; // Aggiorna il prezzo a notte
            document.getElementById('totalPrice').textContent = '€' + total;

           document.getElementById('summary-guests').textContent = guests; // Aggiorna il riepilogo degli ospiti

        } else {
            document.getElementById('nights').textContent = '0';
            document.getElementById('totalPrice').textContent = '€0';
        }
    }
}

// Funzione per inviare il form tramite AJAX (fetch)
function submitBooking(event) {
    event.preventDefault();

    if (!selectedRoomType) {
        alert('Per favore, seleziona prima una camera cliccando su "Seleziona".');
        return;
    }

    console.log("Tentativo di invio form..."); // Debug

    const formElement = document.getElementById('bookingForm');
    const formData = new FormData(formElement);
    
    formData.append('room', selectedRoomType);
    const totalText = document.getElementById('totalPrice').textContent;
    formData.append('total', totalText);

    const submitBtn = formElement.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Invio in corso...';
    }

    fetch('PHP/Process_booking.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
  .then(data => {
        if (data.success) {
            // CASO 1: Tutto ok!
            document.getElementById('success-message').style.display = 'block';
            document.getElementById('bookingForm').reset();
            
            setTimeout(() => {
                window.location.href = 'Conferma.html';
            }, 1500);

        } else {
            // CASO 2: Il PHP ha detto di NO
            alert('Attenzione: ' + data.message);
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Invia Richiesta di Prenotazione';
            }
        }
    })
    .catch(error => {
        console.error('Errore:', error);
        alert('Si è verificato un errore critico. Controlla la console.');
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Invia Richiesta di Prenotazione';
        }
    });
}

// ==========================================================
// INIZIALIZZAZIONE AL CARICAMENTO DELLA PAGINA (DOM Caricato)
// ==========================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM Caricato, inizializzazione..."); // Debug

    const today = new Date().toISOString().split('T')[0];
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');

    // === NUOVA FUNZIONE PER I BADGE IN TEMPO REALE ===
    function aggiornaDisponibilitaRealTime() {
        const valIn = checkinInput.value;
        const valOut = checkoutInput.value;

        if (valIn && valOut) {
            fetch('PHP/Controllo_disponibilita.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `checkin=${valIn}&checkout=${valOut}`
            })
            .then(response => response.json())
            .then(camereOccupate => {
                // 1. Reset: Mette tutti i badge Verdi
                document.querySelectorAll('.badge-status').forEach(badge => {
                    badge.innerText = "Disponibile";
                    badge.style.backgroundColor = "#28a745"; // Verde
                    badge.style.color = "white";
                });

                // 2. Colora di Rosso le camere occupate
               
                camereOccupate.forEach(nomeCamera => {
    const badge = document.querySelector(`.room-badge[data-camera="${nomeCamera}"]`);
    if (badge) {
        badge.innerText = "Occupata";
        badge.classList.add('occupata'); // Aggiunge il rosso del CSS sopra
        badge.style.backgroundColor = "#dc3545"; // Rosso
        badge.style.color = "white";
    }
});
            })
            .catch(err => console.error("Errore controllo disponibilità:", err));
        }
    }
    
     // 1. TROVA L'INPUT DEGLI OSPITI
    const guestsInput = document.getElementById('guests');

    // === GESTIONE CAMPI DATA (Event Listener) ===
    if (checkinInput) {
        checkinInput.setAttribute('min', today);
        checkinInput.addEventListener('change', function() {
            // Imposta il min del checkout
            const checkinDate = new Date(this.value);
            checkinDate.setDate(checkinDate.getDate() + 1);
            const minCheckout = checkinDate.toISOString().split('T')[0];
            if (checkoutInput) checkoutInput.setAttribute('min', minCheckout);
            
            calculateTotal();
            aggiornaDisponibilitaRealTime(); // <-- Chiama il controllo
        });
    }

    if (checkoutInput) {
        checkoutInput.addEventListener('change', function() {
            calculateTotal();
            aggiornaDisponibilitaRealTime(); // <-- Chiama il controllo
        });
    }

    if (guestsInput) {
        // Ogni volta che l'utente cambia il numero (cliccando le freccette o scrivendo)
        guestsInput.addEventListener('change', calculateTotal);
        guestsInput.addEventListener('input', calculateTotal);
    }
    
    
    // === COLLEGAMENTO DEL FORM AL SUBMIT ===
    const form = document.getElementById('bookingForm');
    if (form) {
        form.addEventListener('submit', submitBooking);
        console.log("Evento submit collegato a #bookingForm"); 
    } else {
        console.error("ERRORE: Non ho trovato l'elemento #bookingForm nell'HTML!"); 
    }
});