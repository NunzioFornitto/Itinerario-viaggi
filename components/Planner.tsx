import React, { useState } from 'react';
import { generateTripItinerary } from '../services/puterService';
import { Trip, DayPlan, Language } from '../types';
import { SparklesIcon, MapPinIcon } from './Icons';
import { getTranslation } from '../utils/translations';

interface PlannerProps {
  onSaveTrip: (trip: Trip) => void;
  language: Language;
}

const Planner: React.FC<PlannerProps> = ({ onSaveTrip, language }) => {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'FORM' | 'RESULT'>('FORM');
  const [formData, setFormData] = useState({
    destination: '',
    days: 3,
    budget: 'Medium',
    interests: 'Food, History, Nature'
  });
  const [itinerary, setItinerary] = useState<DayPlan[]>([]);

  const t = getTranslation(language);

  const handleGenerate = async () => {
    if (!formData.destination) return;
    setLoading(true);
    try {
      const plans = await generateTripItinerary(
        formData.destination,
        formData.days,
        formData.budget,
        formData.interests,
        language
      );
      setItinerary(plans);
      setStep('RESULT');
    } catch (e) {
      alert("Failed to generate trip. Please check API Key or try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    const newTrip: Trip = {
      id: Date.now().toString(),
      destination: formData.destination,
      duration: formData.days,
      createdAt: Date.now(),
      itinerary
    };
    onSaveTrip(newTrip);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-pulse">
        <SparklesIcon className="w-16 h-16 text-brand-500 mb-4 animate-spin" />
        <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white transition-colors">{t.loading_planner}</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2 transition-colors">{t.loading_sub}</p>
      </div>
    );
  }

  if (step === 'FORM') {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 mt-8 transition-colors">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif font-bold text-gray-800 dark:text-white transition-colors">{t.planner_title}</h2>
          <p className="text-gray-500 dark:text-gray-400 transition-colors">{t.planner_subtitle}</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">{t.lbl_destination}</label>
            <input
              type="text"
              className="w-full p-4 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-lg transition-colors placeholder-gray-400 dark:placeholder-gray-500"
              placeholder={t.plh_destination}
              value={formData.destination}
              onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">{t.lbl_duration}</label>
              <input
                type="number"
                min={1}
                max={14}
                className="w-full p-3 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-colors"
                value={formData.days}
                onChange={(e) => setFormData({ ...formData, days: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">{t.lbl_budget}</label>
              <select
                className="w-full p-3 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-colors"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              >
                <option>Shoestring</option>
                <option>Medium</option>
                <option>Luxury</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">{t.lbl_interests}</label>
            <textarea
              className="w-full p-3 border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none h-24 resize-none transition-colors placeholder-gray-400 dark:placeholder-gray-500"
              placeholder={t.plh_interests}
              value={formData.interests}
              onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={!formData.destination}
            className="w-full bg-brand-600 text-white font-bold py-4 rounded-xl hover:bg-brand-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <SparklesIcon className="w-5 h-5" />
            {t.btn_generate}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 pb-20">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-serif font-bold text-gray-800 dark:text-white transition-colors">{t.trip_header} {formData.destination}</h2>
        <div className="flex gap-2">
          <button onClick={() => setStep('FORM')} className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors">{t.btn_edit}</button>
          <button onClick={handleSave} className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-500 transition-colors">{t.btn_save}</button>
        </div>
      </div>

      <div className="space-y-8">
        {itinerary.map((day) => (
          <div key={day.day} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden transition-colors">
            <div className="bg-brand-50 dark:bg-slate-700 p-4 border-b border-brand-100 dark:border-slate-600 flex justify-between items-center transition-colors">
              <span className="font-bold text-brand-900 dark:text-brand-100 text-lg">Day {day.day}</span>
              <span className="text-brand-600 dark:text-brand-300 font-medium">{day.theme}</span>
            </div>
            <div className="p-4">
              <div className="relative border-l-2 border-brand-200 dark:border-brand-800 ml-4 space-y-8 my-2">
                {day.items.map((item, idx) => (
                  <div key={idx} className="relative pl-8">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-brand-500 border-2 border-white dark:border-slate-800"></div>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline">
                      <h4 className="font-bold text-gray-800 dark:text-white text-lg transition-colors">{item.activity}</h4>
                      <span className="text-sm font-mono text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-slate-700 px-2 py-0.5 rounded transition-colors">{item.time}</span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mt-1 transition-colors">{item.description}</p>
                    <div className="flex items-center gap-1 mt-2 text-sm text-gray-400 dark:text-gray-500 transition-colors">
                      <MapPinIcon className="w-4 h-4" />
                      {item.locationName}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Planner;