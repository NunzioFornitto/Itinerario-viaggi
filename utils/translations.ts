import { Language } from '../types';

export const translations = {
  en: {
    app_name: "Travel Itinerary",
    home_title: "Travel Itinerary",
    home_subtitle: "Your personal travel companion. Plan trips, discover local gems, and learn about the world.",
    card_planner_title: "Trip Planner",
    card_planner_desc: "Generate complete itineraries in seconds.",
    card_explorer_title: "Explorer",
    card_explorer_desc: "Find real places with Google Maps.",
    card_lens_title: "Lens",
    card_lens_desc: "Identify landmarks with your camera.",
    
    // Planner
    planner_title: "Plan Your Next Adventure",
    planner_subtitle: "Let us architect the perfect journey for you.",
    lbl_destination: "Where to?",
    plh_destination: "e.g., Kyoto, Paris, Cape Town",
    lbl_duration: "Duration (Days)",
    lbl_budget: "Budget",
    lbl_interests: "Interests",
    plh_interests: "e.g. Art museums, vegan food, hiking, nightlife",
    btn_generate: "Generate Itinerary",
    btn_edit: "Edit",
    btn_save: "Save Trip",
    loading_planner: "Designing your dream trip...",
    loading_sub: "Consulting maps, checking weather patterns, and finding hidden gems.",
    trip_header: "Trip to",
    
    // Explorer
    explorer_title: "Local Explorer",
    explorer_subtitle: "Find real places using Google Maps.",
    plh_search: "e.g. Best pizza near the Colosseum",
    btn_search: "Search",
    btn_searching: "Searching...",
    ai_insight: "Local Insights",
    view_maps: "View on Google Maps",

    // Lens
    lens_title: "Travel Lens",
    lens_subtitle: "Take a photo of a landmark to learn its history.",
    tap_upload: "Tap to upload photo",
    analyzing: "Analyzing visual data...",
    insight: "Insight",
    error_lens: "Sorry, I couldn't identify this image. Please try again.",

    // Saved
    saved_title: "Saved Trips",
    no_saved: "No saved trips yet.",
    create_one: "Create one now",
    days_text: "Days",
    plans_text: "Day Plans",

    // Nav
    nav_home: "Home",
    nav_plan: "Plan",
    nav_explore: "Explore",
    nav_lens: "Lens",
    nav_saved: "Saved"
  },
  it: {
    app_name: "Itinerario di Viaggi",
    home_title: "Itinerario di Viaggi",
    home_subtitle: "Il tuo compagno di viaggio personale. Pianifica viaggi, scopri gemme locali e impara sul mondo.",
    card_planner_title: "Pianificatore",
    card_planner_desc: "Genera itinerari completi in pochi secondi.",
    card_explorer_title: "Esplora",
    card_explorer_desc: "Trova luoghi reali con Google Maps.",
    card_lens_title: "Lens",
    card_lens_desc: "Identifica monumenti con la tua fotocamera.",

    // Planner
    planner_title: "Pianifica la tua avventura",
    planner_subtitle: "Creiamo il viaggio perfetto per te.",
    lbl_destination: "Dove vuoi andare?",
    plh_destination: "es. Kyoto, Parigi, Città del Capo",
    lbl_duration: "Durata (Giorni)",
    lbl_budget: "Budget",
    lbl_interests: "Interessi",
    plh_interests: "es. Musei d'arte, cibo vegano, trekking, vita notturna",
    btn_generate: "Genera Itinerario",
    btn_edit: "Modifica",
    btn_save: "Salva Viaggio",
    loading_planner: "Progettando il tuo viaggio da sogno...",
    loading_sub: "Consultando mappe e cercando gemme nascoste.",
    trip_header: "Viaggio a",
    
    // Explorer
    explorer_title: "Esplora Locale",
    explorer_subtitle: "Trova luoghi reali usando Google Maps.",
    plh_search: "es. Migliore pizza vicino al Colosseo",
    btn_search: "Cerca",
    btn_searching: "Cercando...",
    ai_insight: "Panoramica Locale",
    view_maps: "Vedi su Google Maps",

    // Lens
    lens_title: "Travel Lens",
    lens_subtitle: "Scatta una foto a un monumento per scoprirne la storia.",
    tap_upload: "Tocca per caricare foto",
    analyzing: "Analizzando l'immagine...",
    insight: "Intuizione",
    error_lens: "Scusa, non sono riuscito a identificare l'immagine. Riprova.",

    // Saved
    saved_title: "Viaggi Salvati",
    no_saved: "Nessun viaggio salvato.",
    create_one: "Creane uno ora",
    days_text: "Giorni",
    plans_text: "Piani Giornalieri",

    // Nav
    nav_home: "Home",
    nav_plan: "Pianifica",
    nav_explore: "Esplora",
    nav_lens: "Lens",
    nav_saved: "Salvati"
  }
};

export const getTranslation = (lang: Language) => translations[lang];