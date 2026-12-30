import React, { useState, useRef } from 'react';
import { Camera, UploadCloud, Image as ImageIcon, X, Link, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

interface ImageUploaderProps {
  imageUrl: string;
  onChange: (url: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ imageUrl, onChange }) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'camera' | 'url'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        onChange(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setIsCameraActive(true);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not supported in this browser context.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError(
        err?.name === 'NotAllowedError' || err?.message?.includes('Permission')
          ? "Camera permission was denied in your browser settings."
          : "Camera is unavailable in this environment or frame."
      );
    }
  };

  const handleSimulateSamplePhoto = () => {
    const sampleSeafoodPhotos = [
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&q=80&w=800"
    ];
    const randomPhoto = sampleSeafoodPhotos[Math.floor(Math.random() * sampleSeafoodPhotos.length)];
    onChange(randomPhoto);
    stopCamera();
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      onChange(dataUrl);
      stopCamera();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="block font-bold text-slate-700 dark:text-slate-300 text-xs">
          Product Image / Media
        </label>
        
        {/* Input Mode Selector */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg text-[11px] font-bold">
          <button
            type="button"
            onClick={() => { stopCamera(); setActiveTab('upload'); }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all ${
              activeTab === 'upload' ? 'bg-white dark:bg-slate-800 text-[#E7180B] shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <UploadCloud className="w-3 h-3" />
            <span>Drag & Drop</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab('camera'); startCamera(); }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all ${
              activeTab === 'camera' ? 'bg-white dark:bg-slate-800 text-[#E7180B] shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Camera className="w-3 h-3" />
            <span>Camera Capture</span>
          </button>

          <button
            type="button"
            onClick={() => { stopCamera(); setActiveTab('url'); }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-all ${
              activeTab === 'url' ? 'bg-white dark:bg-slate-800 text-[#E7180B] shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Link className="w-3 h-3" />
            <span>URL</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      {imageUrl ? (
        <div className="relative group rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-2 flex items-center gap-4">
          <img
            src={imageUrl}
            alt="Product Preview"
            className="w-20 h-20 rounded-xl object-cover bg-white border border-slate-200 dark:border-slate-800 shrink-0"
          />
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Image Loaded Successfully</span>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-xs">
              {imageUrl.startsWith('data:') ? 'Base64 Local Image / Captured Photo' : imageUrl}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onChange('')}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#E7180B] text-[10px] font-bold hover:bg-red-100 transition-colors"
              >
                <X className="w-3 h-3" />
                <span>Remove Image</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* TAB 1: DRAG & DROP */}
          {activeTab === 'upload' && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-[#E7180B] bg-red-50/50 dark:bg-red-950/30'
                  : 'border-slate-300 dark:border-slate-700 hover:border-[#E7180B]/60 bg-slate-50/50 dark:bg-slate-900/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                className="hidden"
              />
              <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/50 text-[#E7180B] flex items-center justify-center mx-auto mb-2 shadow-xs">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Drag & Drop product image here, or <span className="text-[#E7180B] underline">browse files</span>
              </p>
              <p className="text-[10px] text-slate-400 mt-1">Supports PNG, JPG, WEBP up to 10MB</p>
            </div>
          )}

          {/* TAB 2: LIVE CAMERA CAPTURE */}
          {activeTab === 'camera' && (
            <div className="border border-slate-200 dark:border-slate-700 bg-slate-900 rounded-2xl p-4 text-center space-y-3">
              {cameraError ? (
                <div className="py-5 space-y-3 text-center">
                  <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                  <div>
                    <p className="text-xs font-bold text-white">{cameraError}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Camera hardware is blocked or restricted in iframe mode. Choose a file or sample photo instead:
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => { stopCamera(); setActiveTab('upload'); fileInputRef.current?.click(); }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-bold transition-colors"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Browse Local Files</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSimulateSamplePhoto}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-bold hover:bg-slate-700 transition-colors"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                      <span>Use Stock Seafood Photo</span>
                    </button>

                    <button
                      type="button"
                      onClick={startCamera}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 text-slate-400 text-xs font-bold hover:bg-slate-700 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Camera</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative aspect-video max-h-56 bg-black rounded-xl overflow-hidden border border-slate-700 flex items-center justify-center">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2.5 py-1 rounded-full bg-red-600/80 text-white text-[10px] font-bold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                      <span>LIVE CAMERA</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-black shadow-lg"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Snap Product Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { stopCamera(); setActiveTab('upload'); }}
                      className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: URL INPUT */}
          {activeTab === 'url' && (
            <div className="space-y-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
                Paste Image Web Link (CDN / Unsplash)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="flex-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#E7180B]/50"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
