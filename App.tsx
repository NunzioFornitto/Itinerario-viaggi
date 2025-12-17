import React, { useState, useEffect } from 'react';
import { AppView, Trip, Language } from './types';
import Planner from './components/Planner';
import Explorer from './components/Explorer';
import Lens from './components/Lens';
import { MapPinIcon, SparklesIcon, CameraIcon, HeartIcon, SearchIcon, SunIcon, MoonIcon } from './components/Icons';
import { getTranslation } from './utils/translations';

type Theme = 'light' | 'dark';

function App() {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [language, setLanguage] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');
  const [savedTrips, setSavedTrips] = useState<Trip[]>([]);

  const t = getTranslation(language);

  // Initialize theme from system preference or default
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  // Apply theme class to html element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Simulate Database with LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('viaggio_trips');
    if (saved) {
      setSavedTrips(JSON.parse(saved));
    }
  }, []);

  const saveTrip = (trip: Trip) => {
    const updated = [trip, ...savedTrips];
    setSavedTrips(updated);
    localStorage.setItem('viaggio_trips', JSON.stringify(updated));
    alert("Trip saved to your library!");
    setView(AppView.SAVED);
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const renderContent = () => {
    switch (view) {
      case AppView.HOME:
        return (
          <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
            <div className="mb-8 p-4 bg-brand-50 dark:bg-slate-800 rounded-full inline-block transition-colors">
                <SparklesIcon className="w-12 h-12 text-brand-500" />
            </div>
            <h1 className="text-5xl font-serif font-bold text-gray-900 dark:text-white mb-6 transition-colors">{t.home_title}</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-lg mb-10 transition-colors">
              {t.home_subtitle}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl">
              <button onClick={() => setView(AppView.PLANNER)} className="p-6 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl hover:shadow-lg hover:border-brand-500 dark:hover:border-brand-500 transition-all text-left group">
                <div className="bg-brand-100 dark:bg-slate-700 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-brand-600 dark:text-brand-400 group-hover:bg-brand-500 group-hover:text-white transition-colors">
                  <SparklesIcon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-white text-lg transition-colors">{t.card_planner_title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 transition-colors">{t.card_planner_desc}</p>
              </button>

              <button onClick={() => setView(AppView.EXPLORER)} className="p-6 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl hover:shadow-lg hover:border-brand-500 dark:hover:border-brand-500 transition-all text-left group">
                <div className="bg-purple-100 dark:bg-slate-700 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-purple-600 dark:text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                  <MapPinIcon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-white text-lg transition-colors">{t.card_explorer_title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 transition-colors">{t.card_explorer_desc}</p>
              </button>

              <button onClick={() => setView(AppView.LENS)} className="p-6 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl hover:shadow-lg hover:border-brand-500 dark:hover:border-brand-500 transition-all text-left group">
                <div className="bg-emerald-100 dark:bg-slate-700 w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                  <CameraIcon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-800 dark:text-white text-lg transition-colors">{t.card_lens_title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 transition-colors">{t.card_lens_desc}</p>
              </button>
            </div>
          </div>
        );
      case AppView.PLANNER:
        return <Planner onSaveTrip={saveTrip} language={language} />;
      case AppView.EXPLORER:
        return <Explorer language={language} />;
      case AppView.LENS:
        return <Lens language={language} />;
      case AppView.SAVED:
        return (
          <div className="max-w-4xl mx-auto p-4">
             <h2 className="text-3xl font-serif font-bold text-gray-800 dark:text-white mb-6 mt-4 transition-colors">{t.saved_title}</h2>
             {savedTrips.length === 0 ? (
               <div className="text-center py-20 text-gray-500 dark:text-gray-400">
                 <p>{t.no_saved}</p>
                 <button onClick={() => setView(AppView.PLANNER)} className="mt-4 text-brand-600 dark:text-brand-400 underline">{t.create_one}</button>
               </div>
             ) : (
               <div className="grid gap-4">
                 {savedTrips.map(trip => (
                   <div key={trip.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm flex justify-between items-center transition-colors">
                      <div>
                        <h3 className="font-bold text-xl text-gray-800 dark:text-white transition-colors">{trip.destination}</h3>
                        <p className="text-gray-500 dark:text-gray-400 transition-colors">{trip.duration} {t.days_text} • {trip.itinerary.length} {t.plans_text}</p>
                      </div>
                      <div className="text-xs text-gray-400 dark:text-gray-500">
                        {new Date(trip.createdAt).toLocaleDateString()}
                      </div>
                   </div>
                 ))}
               </div>
             )}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-gray-900 dark:text-white pb-24 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200 dark:border-slate-700 transition-colors">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
           <div 
             className="flex items-center gap-2 font-serif font-bold text-xl text-brand-600 dark:text-brand-400 cursor-pointer"
             onClick={() => setView(AppView.HOME)}
           >
             <SparklesIcon className="w-6 h-6" />
             <span>{t.app_name}</span>
           </div>

           <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === 'light' ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
              </button>

              {/* Language Switcher */}
              <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-lg transition-colors">
                <button 
                    onClick={() => setLanguage('en')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${language === 'en' ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                >
                  EN
                </button>
                <button 
                    onClick={() => setLanguage('it')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${language === 'it' ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                >
                  IT
                </button>
              </div>
           </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {renderContent()}
        <footer className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>
            {language === 'it' ? 'Sviluppato da' : 'Developed by'}{' '}
            <a 
              href="https://www.linkedin.com/in/nunzio-fornitto/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-brand-600 dark:text-brand-400 hover:underline font-medium"
            >
              Nunzio Fornitto
            </a>
          </p>
        </footer>
      </main>

      {/* Bottom Navigation (Mobile Friendly) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 pb-safe z-50 transition-colors">
        <div className="max-w-md mx-auto flex justify-around p-3">
          <NavButton 
            active={view === AppView.HOME} 
            onClick={() => setView(AppView.HOME)} 
            icon={<SparklesIcon className="w-6 h-6" />} 
            label={t.nav_home} 
          />
           <NavButton 
            active={view === AppView.PLANNER} 
            onClick={() => setView(AppView.PLANNER)} 
            icon={<MapPinIcon className="w-6 h-6" />} 
            label={t.nav_plan} 
          />
           <NavButton 
            active={view === AppView.EXPLORER} 
            onClick={() => setView(AppView.EXPLORER)} 
            icon={<SearchIcon className="w-6 h-6" />} 
            label={t.nav_explore} 
          />
          <NavButton 
            active={view === AppView.LENS} 
            onClick={() => setView(AppView.LENS)} 
            icon={<CameraIcon className="w-6 h-6" />} 
            label={t.nav_lens} 
          />
          <NavButton 
            active={view === AppView.SAVED} 
            onClick={() => setView(AppView.SAVED)} 
            icon={<HeartIcon className="w-6 h-6" />} 
            label={t.nav_saved} 
          />
        </div>
      </nav>
    </div>
  );
}

const NavButton = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick} 
    className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${active ? 'text-brand-600 dark:text-brand-400' : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}`}
  >
    {icon}
    <span className="text-[10px] font-medium uppercase tracking-wide">{label}</span>
  </button>
);

export default App;