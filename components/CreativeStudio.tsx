import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Video, Wand, Upload, Loader2, Sparkles } from 'lucide-react';
import { editImageAI, generateVideoAI } from '../services/geminiService';

const CreativeStudio: React.FC = () => {
  const [mode, setMode] = useState<'IMAGE' | 'VIDEO'>('IMAGE');
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null); // Image URL or Video URL
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!image || !prompt) return;
    setLoading(true);
    setResult(null);

    try {
      if (mode === 'IMAGE') {
        const editedImage = await editImageAI(image, prompt);
        setResult(editedImage);
      } else {
        const videoUrl = await generateVideoAI(image, prompt);
        setResult(videoUrl);
      }
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Generation failed. See console for details. (Note: Video requires paid key selection)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card p-6 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="text-secondary" /> Creative Studio
        </h2>
        <div className="bg-gray-800 rounded-lg p-1 flex">
          <button 
            onClick={() => { setMode('IMAGE'); setResult(null); }}
            className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${mode === 'IMAGE' ? 'bg-secondary text-white shadow' : 'text-gray-400 hover:text-white'}`}
          >
            Image Edit
          </button>
          <button 
            onClick={() => { setMode('VIDEO'); setResult(null); }}
            className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${mode === 'VIDEO' ? 'bg-secondary text-white shadow' : 'text-gray-400 hover:text-white'}`}
          >
            Veo Video
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* Input Column */}
        <div className="flex-1 flex flex-col gap-4">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 border-2 border-dashed border-gray-700 hover:border-secondary rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors bg-gray-800/20 group relative overflow-hidden"
          >
            {image ? (
              <img src={image} alt="Original" className="w-full h-full object-contain p-4" />
            ) : (
              <div className="text-center text-gray-500 group-hover:text-gray-300">
                <Upload className="w-10 h-10 mx-auto mb-2" />
                <p>Click to upload source image</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          </div>
          
          <div className="flex gap-2">
            <input 
              type="text" 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'IMAGE' ? "Describe the edit (e.g., 'Add a retro filter')" : "Describe the video motion..."}
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-secondary"
            />
            <button 
              onClick={handleGenerate}
              disabled={loading || !image}
              className="bg-secondary hover:bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="animate-spin w-4 h-4"/> : <Wand className="w-4 h-4"/>}
              {mode === 'IMAGE' ? 'Edit' : 'Animate'}
            </button>
          </div>
          {mode === 'VIDEO' && <p className="text-xs text-gray-500 text-center">Video generation requires a paid API key selection via pop-up.</p>}
        </div>

        {/* Output Column */}
        <div className="flex-1 border border-gray-700 rounded-xl bg-gray-900 flex items-center justify-center relative overflow-hidden">
          {loading ? (
             <div className="text-center">
                <Loader2 className="w-10 h-10 animate-spin text-secondary mx-auto mb-2"/>
                <p className="text-gray-400 animate-pulse">{mode === 'VIDEO' ? 'Dreaming with Veo...' : 'Editing with Flash...'}</p>
             </div>
          ) : result ? (
             mode === 'IMAGE' ? (
                <img src={result} alt="Result" className="w-full h-full object-contain" />
             ) : (
                <video src={result} controls autoPlay loop className="w-full h-full object-contain" />
             )
          ) : (
            <p className="text-gray-600">Generated output will appear here</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreativeStudio;
