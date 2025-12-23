# 🌍 Itinerario di Viaggi

Un'applicazione web moderna per pianificare viaggi, esplorare luoghi e analizzare monumenti, potenziata dall'Intelligenza Artificiale (Puter.js) e dai dati Open Source (OpenStreetMap).

**🚀 Completamente gratuito - Nessuna API Key richiesta!**

## ✨ Funzionalità   

### 1. 📅 Smart Trip Planner (Pianificatore)
Crea itinerari di viaggio dettagliati giorno per giorno in pochi secondi.  
- **Come funziona**: Inserisci destinazione, budget, giorni e interessi.  
- **Tecnologia**: Usa **GPT-4o** (via Puter.js) per generare un piano strutturato in formato JSON.
- **Output**: Attività divise per orari, temi giornalieri e consigli pratici.

### 2. 🗺️ Local Explorer (Esplora)
Trova i posti migliori intorno a te o in una città specifica.
- **Smart Search**: L'IA capisce se cerchi "Vicino a me" (usa il GPS) o "A Parigi" (usa la ricerca globale).
- **Dati Reali**: Integrazione con **OpenStreetMap (Nominatim)** per trovare luoghi reali, indirizzi e coordinate senza costi.   
- **Mappe**: Schede interattive che portano direttamente alla posizione su Google Maps.

### 3. 📸 AI Lens (Visione)
Scatta o carica una foto di un monumento per sapere cos'è.
- **Tecnologia**: Usa **GPT-4o Vision** per analizzare l'immagine.
- **Risultato**: Riconosce il luogo, ne racconta la storia e fornisce curiosità culturalmente rilevanti.

---

## 🛠️ Stack Tecnologico

- **Frontend**: React 19 + Vite
- **Styling**: Tailwind CSS (con animazioni e Dark Mode)
- **AI Service**: [Puter.js](https://puter.com) (GPT-4o / GPT-4o-mini)
- **Maps API**: OpenStreetMap Nominatim (REST API)
- **Icons**: Heroicons (via SVG components)

## 🚀 Come iniziare

1. **Clona il repository**:
   ```bash
   git clone <url-repository>
   cd Itinerario-viaggi
   ```

2. **Installa le dipendenze**:
   ```bash
   npm install
   ```
   *(Nota: Puter.js è caricato via CDN in index.html per stabilità)*

3. **Avvia il server di sviluppo**:
   ```bash
   npm run dev
   ```

4. **Apri il browser**:
   Visita `http://localhost:5173` (o la porta indicata).   

## 🔒 Privacy & Sicurezza   
- **Nessuna API Key**: Non serve inserire carte di credito o chiavi di OpenAI/Google.
- **GPS Privacy**: La posizione viene usata esclusivamente nel browser per l'Explorer "Vicino a me" e non viene salvata.

---
*Progetto sviluppato con ❤️ usando tecnologie Open Source.*
