// 1. Funzione di supporto aggiornata: ora restituisce anche la classe dell'animazione!
function getWeatherInfo(code) {
    if (code === 0) return { icon: '☀️', desc: 'Sereno', anim: 'anim-sole' };
    if (code >= 1 && code <= 3) return { icon: '⛅', desc: 'Nuvoloso', anim: 'anim-nuvola' };
    if (code >= 45 && code <= 48) return { icon: '🌫️', desc: 'Nebbia', anim: 'anim-nuvola' };
    if (code >= 51 && code <= 67) return { icon: '🌧️', desc: 'Pioggia', anim: 'anim-pioggia' };
    if (code >= 71 && code <= 77) return { icon: '❄️', desc: 'Neve', anim: 'anim-fluttua' }; // La neve fluttua
    if (code >= 80 && code <= 82) return { icon: '🌦️', desc: 'Acquazzoni', anim: 'anim-pioggia' };
    if (code >= 95) return { icon: '⛈️', desc: 'Temporale', anim: 'anim-pioggia' };
    return { icon: '❓', desc: 'Sconosciuto', anim: '' };
}

//funzione che decide il colore in base alla temperatura
function updateCardColor(temp) {
    //cerco la scheda meteo tramite il suo ID
    const meteoCard =document.getElementById('meteo');

    if (temp <10){
        //freddo
        meteoCard.style.background='linear-gradient(135deg, #e0f2fe, #base6fd)';
    }
    else if (temp >= 10 && temp <= 18) {
        // Fresco: gradiente verde chiaro (simile al tuo tema originale)
        meteoCard.style.background = 'linear-gradient(135deg, #f8fbf9, #e8f4e8)';
    } else if (temp >= 19 && temp <= 26) {
        // Tiepido: gradiente giallo chiaro
        meteoCard.style.background = 'linear-gradient(135deg, #fef9c3, #fde047)';
    } else {
        // Caldo: gradiente arancione
        meteoCard.style.background = 'linear-gradient(135deg, #ffedd5, #fdba74)';
    }
}


// 2. Funzione principale che scarica i dati da Internet
async function updateWeatherReal() {
    try {
        const lat = 44.11; // Latitudine di Molino del Pallone
        const lon = 10.96; // Longitudine
        
        // Questo link ora chiede all'API sia i dati correnti che quelli giornalieri (daily)
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=Europe%2FRome`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        // --- SEZIONE A: Aggiorniamo il meteo di ORA ---
        const current = data.current;

        // 1. Salviamo la temperatura in una variabile (per usarla per il colore)
        const currentTemp = Math.round(current.temperature_2m);
        
        // 2. Aggiorniamo il testo nell'HTML (quello che vede l'utente)
        document.getElementById('currentTemp').textContent = currentTemp + '°C';
        
        // 3. MAGIA DEI COLORI: Chiamiamo la funzione per cambiare lo sfondo
        updateCardColor(currentTemp);

        // 4. Continuiamo con gli altri dati come prima...
        document.getElementById('windSpeed').textContent = Math.round(current.wind_speed_10m) + ' km/h';
        document.getElementById('humidity').textContent = current.relative_humidity_2m + '%';
        // ... e così via per il resto dei dati
        
        document.getElementById('currentTemp').textContent = Math.round(current.temperature_2m) + '°C';
        document.getElementById('windSpeed').textContent = Math.round(current.wind_speed_10m) + ' km/h';
        document.getElementById('humidity').textContent = current.relative_humidity_2m + '%';
        document.getElementById('feelsLike').textContent = Math.round(current.apparent_temperature) + '°C';
        document.getElementById('precipitation').textContent = current.precipitation + ' mm';
        document.getElementById('pressure').textContent = Math.round(current.surface_pressure) + ' hPa';

        // Usiamo la nostra funzione di supporto per l'icona corretta
        const weatherInfo = getWeatherInfo(current.weather_code);
        
        // Troviamo l'elemento HTML dell'icona
        const iconElement = document.querySelector('.temp-icon');
        
        // Inseriamo l'emoji
        iconElement.textContent = weatherInfo.icon;
        
        // Assegniamo la classe base 'temp-icon' PIÙ la classe dell'animazione ('anim-sole', 'anim-nuvola', ecc.)
        iconElement.className = 'temp-icon ' + weatherInfo.anim;
        
        // Inseriamo la descrizione in testo
        document.getElementById('weatherDesc').textContent = weatherInfo.desc;

        

        // Estraiamo solo l'orario da alba e tramonto (es. da "2026-03-12T06:30" prendiamo "06:30")
        const alba = data.daily.sunrise[0].split('T')[1];
        const tramonto = data.daily.sunset[0].split('T')[1];
        document.getElementById('sunTimes').textContent = `${alba} / ${tramonto}`;

        // --- SEZIONE B: Aggiorniamo le previsioni dei 7 GIORNI ---
        const forecastDays = document.querySelectorAll('.forecast-day'); // Trova tutti i riquadri dei giorni
        
        forecastDays.forEach((dayElement, index) => {
            // Estraiamo i dati per il giorno specifico (index va da 0 a 6)
            const maxTemp = Math.round(data.daily.temperature_2m_max[index]);
            const minTemp = Math.round(data.daily.temperature_2m_min[index]);
            const dailyCode = data.daily.weather_code[index];
            const dateStr = data.daily.time[index]; // Es: "2026-03-12"

            const info = getWeatherInfo(dailyCode);
            
            // Inseriamo i dati nell'HTML
            dayElement.querySelector('.forecast-icon').textContent = info.icon;
            dayElement.querySelector('.forecast-temp').textContent = `${maxTemp}° / ${minTemp}°`;
            dayElement.querySelector('.forecast-desc').textContent = info.desc;

            // Calcoliamo il nome del giorno (Oggi, Domani, Lun 14, ecc.)
            const dateObj = new Date(dateStr);
            const giorniNomi = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
            let nomeGiorno = '';
            
            if (index === 0) nomeGiorno = 'Oggi';
            else if (index === 1) nomeGiorno = 'Domani';
            else nomeGiorno = `${giorniNomi[dateObj.getDay()]} ${dateObj.getDate()}`;
            
            dayElement.querySelector('.forecast-day-name').textContent = nomeGiorno;
        });

        // Aggiorniamo l'orario dell'ultimo aggiornamento a schermo
        updateTime();
        
    } catch (error) {
        console.error("Errore di connessione all'API Meteo:", error);
    }
}

// 3. Funzioni per l'orario e per l'interfaccia (Webcam, ecc.)
function updateTime() {
    const now = new Date();
    const timeString = now.getHours().toString().padStart(2, '0') + ':' + 
                     now.getMinutes().toString().padStart(2, '0');
    document.getElementById('updateTime').textContent = timeString;
    document.getElementById('webcamTime').textContent = timeString;
}

function refreshWebcam() {
    alert('🔄 Webcam aggiornata!');
    updateTime();
}

function viewFullscreen() {
    alert('⛶ Apertura schermo intero...');
}

function viewArchive() {
    alert('📁 Archivio webcam in sviluppo!');
}

// 4. Inizializzazione della pagina
updateTime();
updateWeatherReal(); // Chiamiamo i dati veri appena si apre la pagina

// Aggiorna il meteo ogni 15 minuti e l'orologio ogni minuto
setInterval(updateWeatherReal, 900000);
setInterval(updateTime, 60000);

// 5. Animazioni visive (Smooth scroll e comparsa elementi)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.stat-card, .trail-item, .forecast-day').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    observer.observe(el);
});