// 1. SCORRIMENTO FLUIDO (Smooth Scrolling)
// Cerca tutti i link che iniziano con "#" e quando ci clicchi, fa scivolare la pagina dolcemente verso la sezione
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault(); // Blocca il salto istantaneo di default
        // Trova l'elemento a cui punta il link
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            // Scivola verso l'elemento
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// 2. FUNZIONE PER ANIMARE I NUMERI DELLE STATISTICHE (Contatore)
// Prende un elemento HTML (es. uno zero) e lo fa salire fino a un numero "target"
function animateCounter(element) {
    // Legge il numero finale da raggiungere (es. 100) dall'attributo HTML 'data-target'
    const target = parseInt(element.getAttribute('data-target'));
    // Legge eventuali suffissi o prefissi (es. "%" o "+")
    const suffix = element.getAttribute('data-suffix') || '';
    const prefix = element.getAttribute('data-prefix') || '';
    
    let current = 0; // Si parte da zero
    const increment = target / 50; // Calcola di quanto aumentare il numero ad ogni "tic" per avere un'animazione fluida
    
    // Crea un timer (setInterval) che ripete il codice ogni 30 millisecondi
    const timer = setInterval(() => {
        current += increment; // Aumenta il numero corrente
        
        // Se abbiamo raggiunto o superato il bersaglio
        if (current >= target) {
            // Scrive il numero finale esatto con prefissi e suffissi
            element.textContent = prefix + target + suffix;
            clearInterval(timer); // Ferma il timer per non sprecare risorse
        } else {
            // Se stiamo ancora contando, scrive il numero arrotondato per eccesso
            element.textContent = prefix + Math.ceil(current) + suffix;
        }
    }, 30);
}

// 3. OSSERVATORE DEGLI ELEMENTI (Intersection Observer)
// Questa è una tecnologia per capire quando un pezzo del sito entra nel campo visivo dello schermo
const observerOptions = {
    threshold: 0.1, // L'animazione parte quando almeno il 10% dell'elemento è visibile
    rootMargin: "0px" // Non aggiunge margini extra allo schermo
};

// Crea l'osservatore
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        // Se l'elemento sta intersecando lo schermo (è visibile)
        if (entry.isIntersecting) {
            // Anima opacità (lo rende visibile) e movimento (lo fa salire)
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            
            // CONTATORE STATISTICHE: Se l'elemento che appare è una statistica...
            if (entry.target.classList.contains('stat-card')) {
                // Trova il numero da animare
                const numberEl = entry.target.querySelector('.stat-number');
                // Se c'è un numero e non è già stato animato in precedenza
                if (numberEl && !numberEl.classList.contains('animated')) {
                    animateCounter(numberEl); // Lancia la funzione contatore spiegata sopra
                    numberEl.classList.add('animated'); // Gli mette un'etichetta "animated" così non riparte da zero se scorri su e giù
                }
            }
            
            // Smette di osservare l'elemento una volta che l'animazione è finita (per risparmiare batteria/memoria)
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// 4. PREPARAZIONE DEGLI ELEMENTI DA ANIMARE
// Seleziona tutte le statistiche, gli elementi della timeline, le foto della galleria e i box laterali
document.querySelectorAll('.stat-card, .timeline-item, .gallery-item, .sidebar-card').forEach(el => {
    // Li nasconde inizialmente (opacità 0) e li spinge giù di 30px
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    // Imposta quanto deve essere morbida l'animazione di entrata
    el.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
    
    // Dice all'osservatore (creato sopra) di tenere d'occhio questo elemento
    observer.observe(el);
});