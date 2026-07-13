import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { 
  Upload, 
  FileText, 
  Camera, 
  Image as ImageIcon,
  Trash2,
  Brain
} from 'lucide-react';

export const UploadModule: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const processFile = (selectedFile: File) => {
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') {
      setFile(selectedFile);
      setPreview(null); // No preview image for PDFs
    } else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext || '')) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      showToast("Invalid file type. Please upload PNG, JPG, JPEG, WEBP or PDF.", "error");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Camera integration
  const startCamera = async () => {
    setCameraActive(true);
    setFile(null);
    setPreview(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access failed", err);
      showToast("Could not access camera device.", "error");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const capturedFile = new File([blob], `camera_scan_${Date.now()}.jpg`, { type: "image/jpeg" });
            processFile(capturedFile);
            stopCamera();
          }
        }, "image/jpeg");
      }
    }
  };

  const clearSelection = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = () => {
    if (!file) return;
    // Route to processing screen, passing the file as state object
    navigate('/dashboard/processing', { state: { file } });
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Scan Study Notes</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Upload educational materials, worksheets, textbook scans, or equations to start learning.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Upload panel */}
        <div className="md:col-span-2 flex flex-col gap-4">
          
          {!cameraActive ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer text-center transition-all duration-200 min-h-[300px] bg-white/40 dark:bg-gray-900/10 ${
                isDragActive 
                  ? 'border-primary bg-primary/5' 
                  : 'border-gray-200 dark:border-gray-800/80 hover:border-primary/50 dark:hover:border-primary/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept=".png,.jpg,.jpeg,.webp,.pdf"
                onChange={handleChange}
              />
              
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-base">Drag & Drop file here</h4>
                <p className="text-sm text-gray-400 mt-1">or click to choose files from device</p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-3 font-semibold">Supports PNG, JPG, JPEG, WEBP or PDF</p>
              </div>
            </div>
          ) : (
            <div className="relative border-2 border-gray-200 dark:border-gray-800 rounded-3xl overflow-hidden bg-black aspect-video flex flex-col justify-end">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="w-14 h-14 bg-white hover:bg-gray-100 rounded-full flex items-center justify-center border-4 border-gray-300 text-gray-800 shadow-lg transform active:scale-95 transition-transform"
                  aria-label="Capture Photo"
                >
                  <Camera className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold shadow-md"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Quick Actions (Camera Capture) */}
          {!cameraActive && (
            <div className="flex gap-4">
              <button
                type="button"
                onClick={startCamera}
                className="flex-grow py-3 px-4 border border-gray-200 dark:border-gray-800 hover:bg-gray-100/50 dark:hover:bg-gray-800/40 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 text-sm"
              >
                <Camera className="w-4 h-4" /> Use System Camera
              </button>
            </div>
          )}
        </div>

        {/* Preview / Detail Side card */}
        <div className="flex flex-col gap-6">
          <div className="glass-card border rounded-3xl p-6 flex flex-col gap-6 shadow-sm min-h-[300px]">
            <h3 className="font-bold text-lg border-b border-gray-100 dark:border-gray-800/80 pb-3">Scanned Preview</h3>

            {file ? (
              <div className="flex-grow flex flex-col justify-between gap-6">
                
                {/* Preview image or doc card */}
                {preview ? (
                  <div className="relative rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 max-h-48 flex items-center justify-center">
                    <img src={preview} alt="Notes Scanned" className="w-full h-full object-contain" />
                    <button
                      type="button"
                      onClick={clearSelection}
                      className="absolute top-2 right-2 p-2 bg-black/60 hover:bg-black/80 text-white rounded-lg transition-colors"
                      aria-label="Clear file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="relative p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-400 flex items-center justify-center">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="overflow-hidden flex-grow">
                      <h4 className="font-bold text-sm truncate">{file.name}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{(file.size / (1024 * 1024)).toFixed(2)} MB • PDF</p>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelection}
                      className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 rounded-lg transition-colors"
                      aria-label="Clear file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Details list */}
                <div className="flex flex-col gap-2.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">File Type:</span>
                    <span className="font-semibold uppercase">{file.name.split('.').pop()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Scanned Size:</span>
                    <span className="font-semibold">{(file.size / 1024).toFixed(1)} KB</span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  onClick={handleSubmit}
                  className="w-full py-3.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all duration-200"
                >
                  <Brain className="w-4 h-4" /> Generate Study Assistant
                </button>
              </div>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center gap-2 text-center py-8">
                <ImageIcon className="w-10 h-10 text-gray-300 dark:text-gray-700" />
                <p className="text-sm text-gray-400">Select a notes sheet to inspect properties and begin processing.</p>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
};
