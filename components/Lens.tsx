import React, { useRef, useState } from 'react';
import { analyzeLandmark } from '../services/puterService';
import { CameraIcon, SparklesIcon } from './Icons';
import { Language } from '../types';
import { getTranslation } from '../utils/translations';

interface LensProps {
  language: Language;
}

const Lens: React.FC<LensProps> = ({ language }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = getTranslation(language);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setImage(base64);
      setAnalysis(''); // clear previous
      processImage(base64.split(',')[1]); // remove data:image/jpeg;base64, prefix
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (base64Raw: string) => {
    setLoading(true);
    try {
      const result = await analyzeLandmark(base64Raw, language);
      setAnalysis(result);
    } catch (e) {
      setAnalysis(t.error_lens);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 pb-24 flex flex-col items-center">
      <div className="text-center mb-8 mt-4">
        <h2 className="text-3xl font-serif font-bold text-gray-800 dark:text-white transition-colors">{t.lens_title}</h2>
        <p className="text-gray-500 dark:text-gray-400 transition-colors">{t.lens_subtitle}</p>
      </div>

      <div
        className="relative w-full aspect-[4/3] bg-gray-100 dark:bg-slate-800 rounded-2xl border-2 border-dashed border-gray-300 dark:border-slate-600 flex flex-col items-center justify-center cursor-pointer hover:border-brand-500 dark:hover:border-brand-500 hover:bg-brand-50 dark:hover:bg-slate-700 transition-colors overflow-hidden group"
        onClick={() => fileInputRef.current?.click()}
      >
        {image ? (
          <img src={image} alt="Uploaded" className="w-full h-full object-cover" />
        ) : (
          <>
            <CameraIcon className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-2 group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors" />
            <p className="text-gray-500 dark:text-gray-400 font-medium group-hover:text-brand-600 dark:group-hover:text-brand-300 transition-colors">{t.tap_upload}</p>
          </>
        )}
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />
      </div>

      {loading && (
        <div className="mt-8 flex flex-col items-center text-brand-600 dark:text-brand-400 animate-pulse transition-colors">
          <SparklesIcon className="w-8 h-8 mb-2 animate-spin" />
          <span className="font-medium">{t.analyzing}</span>
        </div>
      )}

      {analysis && !loading && (
        <div className="mt-8 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700 w-full transition-colors">
          <h3 className="text-xl font-serif font-bold mb-3 flex items-center gap-2 text-gray-900 dark:text-white transition-colors">
            <SparklesIcon className="w-5 h-5 text-brand-500" />
            {t.insight}
          </h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line transition-colors">
            {analysis}
          </p>
        </div>
      )}
    </div>
  );
};

export default Lens;