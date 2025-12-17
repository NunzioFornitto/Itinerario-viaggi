import React, { useState, useEffect } from 'react';
import { searchPlacesNearby } from '../services/puterService';
import { GroundingChunk, Language } from '../types';
import { SearchIcon, MapPinIcon } from './Icons';
import { getTranslation } from '../utils/translations';

interface ExplorerProps {
  language: Language;
}

const Explorer: React.FC<ExplorerProps> = ({ language }) => {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState<{ lat: number, lng: number } | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string, chunks: GroundingChunk[] } | null>(null);

  const t = getTranslation(language);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
      }, (err) => {
        console.warn("Location permission denied", err);
      });
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const data = await searchPlacesNearby(query, location?.lat, location?.lng, language);
      setResult(data);
    } catch (err) {
      alert("Search failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 pb-24">
      <div className="text-center mb-8 mt-4">
        <h2 className="text-3xl font-serif font-bold text-gray-800 dark:text-white transition-colors">{t.explorer_title}</h2>
        <p className="text-gray-500 dark:text-gray-400 transition-colors">{t.explorer_subtitle}</p>
      </div>

      <form onSubmit={handleSearch} className="relative mb-8">
        <input
          type="text"
          placeholder={t.plh_search}
          className="w-full pl-12 pr-4 py-4 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm focus:ring-2 focus:ring-brand-500 focus:outline-none text-lg transition-colors placeholder-gray-400 dark:placeholder-gray-500"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400 dark:text-gray-500" />
        <button
          type="submit"
          disabled={loading || !query}
          className="absolute right-2 top-2 bottom-2 bg-brand-600 text-white px-6 rounded-lg font-medium hover:bg-brand-500 disabled:opacity-50 transition-colors"
        >
          {loading ? t.btn_searching : t.btn_search}
        </button>
      </form>

      {/* Location Status Indicator */}
      <div className="flex justify-center mb-6">
        {location ? (
          <span className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1 bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-full border border-green-200 dark:border-green-800">
            <MapPinIcon className="w-3 h-3" /> Using your location for local results
          </span>
        ) : (
          <button
            onClick={() => {
              navigator.geolocation.getCurrentPosition((pos) => {
                setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
              }, (err) => {
                console.error("Geo error:", err);
                if (err.code === 1) {
                  alert("Permission denied. You blocked location access. Reset permissions in the URL bar (lock icon).");
                } else if (err.code === 2) {
                  alert("Position unavailable. Ensure GPS is on.");
                } else if (err.code === 3) {
                  alert("Location request timed out.");
                } else {
                  alert(`Could not get location: ${err.message}`);
                }
              }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 });
            }}
            className="text-sm text-brand-600 dark:text-brand-400 flex items-center gap-1 hover:underline"
          >
            <MapPinIcon className="w-3 h-3" /> Enable location for better results
          </button>
        )}
      </div>

      {result && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
            <h3 className="font-serif font-bold text-lg mb-3 text-gray-900 dark:text-white transition-colors">{t.ai_insight}</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap transition-colors">{result.text}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.chunks.map((chunk, idx) => {
              const mapData = chunk.maps;
              if (!mapData) return null;

              const snippet = mapData.placeAnswerSources?.[0]?.reviewSnippets?.[0]?.snippet;

              return (
                <a
                  key={idx}
                  href={mapData.uri}
                  target="_blank"
                  rel="noreferrer"
                  className="block bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-gray-800 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                        {mapData.title}
                      </h4>
                      {snippet && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2 transition-colors">"{snippet}"</p>
                      )}
                    </div>
                    <div className="bg-brand-50 dark:bg-slate-700 p-2 rounded-full text-brand-500 dark:text-brand-400 transition-colors">
                      <MapPinIcon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="mt-4 text-xs text-brand-400 dark:text-brand-300 font-medium uppercase tracking-wide transition-colors">
                    {t.view_maps}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Explorer;