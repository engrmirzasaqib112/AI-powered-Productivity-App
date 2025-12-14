import React, { useRef, useState, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, Activity } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { createPcmBlob, decodeAudioData, decodeAudio, blobToBase64 } from '../services/geminiService';

const LiveConversation: React.FC = () => {
  const [isLive, setIsLive] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<Promise<any> | null>(null); // Stores the session promise
  const streamRef = useRef<MediaStream | null>(null);
  
  // Audio playback state
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const startSession = async () => {
    if (isLive) return;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1
        }, 
        video: videoEnabled 
      });
      streamRef.current = stream;

      // Setup Video
      if (videoEnabled && videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      // Audio Contexts
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioContextClass({ sampleRate: 16000 });
      const outputCtx = new AudioContextClass({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;
      
      const inputSource = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);

      // Connect Live API
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
             console.log("Live Session Open");
             setIsLive(true);
          },
          onmessage: async (msg: LiveServerMessage) => {
             const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
             if (audioData) {
                // Audio Playback Logic
                const ctx = outputCtx;
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                
                const audioBuffer = await decodeAudioData(
                  decodeAudio(audioData),
                  ctx,
                  24000,
                  1
                );
                
                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(ctx.destination);
                source.addEventListener('ended', () => {
                    sourcesRef.current.delete(source);
                });
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
             }
             
             if (msg.serverContent?.interrupted) {
                 // Stop all current audio if interrupted
                 sourcesRef.current.forEach(s => s.stop());
                 sourcesRef.current.clear();
                 nextStartTimeRef.current = 0;
             }
          },
          onclose: () => {
             setIsLive(false);
             stopSession();
          },
          onerror: (err) => {
             console.error("Live API Error:", err);
             setIsLive(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } }
          },
          systemInstruction: { parts: [{ text: "You are a helpful, witty productivity companion." }] }
        }
      });
      
      sessionRef.current = sessionPromise;

      // Audio Input Streaming
      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBlob = createPcmBlob(inputData);
        sessionPromise.then(session => {
             session.sendRealtimeInput({ media: pcmBlob });
        });
      };
      
      inputSource.connect(processor);
      processor.connect(inputCtx.destination);

      // Video Frame Streaming (if enabled)
      if (videoEnabled) {
         const interval = setInterval(() => {
             if (videoRef.current && canvasRef.current && sessionRef.current) {
                 const canvas = canvasRef.current;
                 const video = videoRef.current;
                 const ctx = canvas.getContext('2d');
                 if(ctx && video.videoWidth > 0) {
                     canvas.width = video.videoWidth * 0.2; // downscale for performance
                     canvas.height = video.videoHeight * 0.2;
                     ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                     canvas.toBlob(async (blob) => {
                         if(blob) {
                             const b64 = await blobToBase64(blob);
                             sessionPromise.then(s => {
                                 s.sendRealtimeInput({ media: { mimeType: 'image/jpeg', data: b64 }});
                             });
                         }
                     }, 'image/jpeg', 0.6);
                 }
             }
         }, 1000); // 1 FPS for frames
         (window as any).videoInterval = interval;
      }

    } catch (e) {
      console.error("Failed to start live session", e);
      setIsLive(false);
    }
  };

  const stopSession = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
    }
    if ((window as any).videoInterval) {
        clearInterval((window as any).videoInterval);
    }
    // Note: session.close() is not explicitly exposed in current type defs easily, rely on close event or simply dropping the connection ref in this demo context.
    setIsLive(false);
    sessionRef.current = null;
  };

  // Clean up
  useEffect(() => {
      return () => stopSession();
  }, []);

  return (
    <div className="bg-card p-6 rounded-xl shadow-lg border border-gray-700 h-full flex flex-col items-center justify-center relative">
        {videoEnabled && (
            <video 
                ref={videoRef} 
                muted 
                playsInline 
                className="absolute inset-0 w-full h-full object-cover opacity-20 rounded-xl pointer-events-none" 
            />
        )}
        <canvas ref={canvasRef} className="hidden" />

        <div className="z-10 text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-2">
                <Activity className={isLive ? "text-red-500 animate-pulse" : "text-gray-500"} />
                Live Conversation
            </h2>
            <p className="text-gray-400 max-w-md mx-auto">
                Talk to your AI assistant in real-time. Enable camera to let it see your environment.
            </p>
        </div>

        <div className="z-10 flex gap-4 items-center">
             <button 
                onClick={() => setVideoEnabled(!videoEnabled)}
                className={`p-4 rounded-full transition-colors border ${videoEnabled ? 'bg-gray-700 border-white text-white' : 'bg-gray-900 border-gray-700 text-gray-500'}`}
                disabled={isLive} // Don't swap video mid-session for simplicity
             >
                {videoEnabled ? <Video /> : <VideoOff />}
             </button>

             <button 
                onClick={isLive ? stopSession : startSession}
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all transform hover:scale-105 shadow-xl ${
                    isLive 
                    ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                    : 'bg-primary hover:bg-indigo-600'
                }`}
             >
                {isLive ? <MicOff className="w-10 h-10 text-white" /> : <Mic className="w-10 h-10 text-white" />}
             </button>
        </div>
        
        {isLive && (
            <div className="mt-8 z-10 bg-black/50 px-4 py-2 rounded-full text-sm text-green-400 border border-green-500/30">
                Listening...
            </div>
        )}
    </div>
  );
};

export default LiveConversation;
