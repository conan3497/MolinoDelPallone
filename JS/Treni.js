// 1. GESTIONE DELLE SCHEDE (TABS) DEGLI ORARI
// Questa funzione viene chiamata quando clicchi sui pulsanti "Arrivi" o "Partenze"
// Il parametro 'type' sarà l'ID della sezione da mostrare (es. 'arrivi' o 'partenze')
function showSchedule(type) {
    // Passo 1: Nascondi tutte le tabelle degli orari
    document.querySelectorAll('.schedule-content').forEach(content => {
        content.classList.remove('active'); // Rimuove la classe che le rende visibili
    });
    
    // Passo 2: Disattiva visivamente tutti i pulsanti (tolglie la riga verde sotto)
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Passo 3: Mostra solo la tabella corrispondente al pulsante cliccato
    document.getElementById(type).classList.add('active');
    
    // Passo 4: Attiva visivamente il pulsante che hai appena cliccato
    // 'event.target' si riferisce all'elemento esatto su cui l'utente ha cliccato
    event.target.classList.add('active');
}

// 2. ANIMAZIONI ALLO SCROLL (Effetto comparsa)
// Impostazioni per l'Intersection Observer (chi decide quando un elemento entra nello schermo)
const observerOptions = {
    threshold: 0.1, // L'animazione parte quando l'elemento è visibile al 10%
    rootMargin: '0px 0px -50px 0px' // Fa partire l'animazione leggermente prima che l'elemento tocchi il bordo basso
};

// Crea l'osservatore che si occuperà di far comparire le cose
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        // Se l'elemento è appena entrato nel campo visivo...
        if (entry.isIntersecting) {
            // ...lo rende visibile e lo riporta nella sua posizione naturale
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Seleziona le card, i servizi e i contatti e li prepara per essere animati
document.querySelectorAll('.info-card, .service-item, .contact-card').forEach(el => {
    // Li nasconde e li sposta in basso di 30 pixel
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
    // Dice all'osservatore di iniziare a "guardare" questo elemento
    observer.observe(el);
});

// 3. OROLOGIO IN TEMPO REALE PER L'ULTIMO AGGIORNAMENTO
// Funzione per calcolare e mostrare l'orario attuale
function aggiornaOrarioVerifica() {
    // Chiediamo al computer/telefono che ore sono esattamente adesso
    const now = new Date();
    
    // Estraiamo le ore e i minuti. 
    // padStart(2, '0') serve a dire: "Se il numero è di una sola cifra (es. 9), mettici uno 0 davanti (es. 09)"
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    // Uniamo ore e minuti con i due punti nel mezzo per creare il formato HH:MM
    const orarioEsatto = hours + ':' + minutes;
    
    // Cerchiamo lo <span> nella pagina HTML che deve mostrare questo orario
    const elementoOrario = document.getElementById('orario-verifica');
    
    // Se l'elemento esiste nella pagina, aggiorniamo il suo testo con l'orario appena calcolato
    if (elementoOrario) {
        elementoOrario.textContent = orarioEsatto;
    }
}

// Eseguiamo la funzione subito, appena il caricamento della pagina è completato
aggiornaOrarioVerifica();

// setInterval serve a far ripetere una funzione automaticamente
// Qui stiamo dicendo: esegui "aggiornaOrarioVerifica" ogni 60000 millisecondi (cioè 1 minuto)
setInterval(aggiornaOrarioVerifica, 60000);