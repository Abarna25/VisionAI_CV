import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../hooks/useToast';
import { Loader2, CheckCircle2, Circle, BrainCircuit } from 'lucide-react';

interface ProcessingStage {
  label: string;
  status: 'idle' | 'running' | 'done';
}

export const Processing: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const file: File | null = location.state?.file || null;

  const [stages, setStages] = useState<ProcessingStage[]>([
    { label: 'Uploading study material...', status: 'running' },
    { label: 'Preprocessing image layout (OpenCV)...', status: 'idle' },
    { label: 'Extracting formulas & text (EasyOCR)...', status: 'idle' },
    { label: 'Detecting diagrams, plots & coordinates (YOLOv8)...', status: 'idle' },
    { label: 'Synthesizing conceptual analysis (Gemini)...', status: 'idle' },
    { label: 'Configuring quizzes, flashcards & mind maps...', status: 'idle' }
  ]);

  useEffect(() => {
    if (!file) {
      showToast("No file uploaded. Please upload a file first.", "error");
      navigate('/dashboard/upload');
      return;
    }

    uploadAndProcess();
  }, [file]);

  const uploadAndProcess = async () => {
    if (!file) return;

    // Simulate stage progress transitions to keep the UX interactive
    const stageInterval = setInterval(() => {
      setStages((prevStages) => {
        const next = [...prevStages];
        const runningIdx = next.findIndex(s => s.status === 'running');
        
        if (runningIdx !== -1) {
          // Complete current, start next if exists
          next[runningIdx].status = 'done';
          if (runningIdx + 1 < next.length) {
            next[runningIdx + 1].status = 'running';
          }
        }
        return next;
      });
    }, 1800);

    try {
      const formData = new FormData();
      formData.append('file', file);

      let response;
      const isPdf = file.name.split('.').pop()?.toLowerCase() === 'pdf';
      
      if (isPdf) {
        response = await api.post('/upload/pdf', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await api.post('/upload/image', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      // Stop artificial intervals and set all stages to done
      clearInterval(stageInterval);
      setStages((prev) => prev.map(s => ({ ...s, status: 'done' })));
      
      showToast("Study package generated successfully!", "success");
      
      const uploadId = response.data.upload_id;
      // Navigate to results screen
      navigate(`/dashboard/results/${uploadId}`);

    } catch (error: any) {
      clearInterval(stageInterval);
      console.error(error);
      const detail = error.response?.data?.detail || "Processing failed. Please check backend server configuration or API keys.";
      showToast(detail, "error");
      navigate('/dashboard/upload');
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] flex flex-col items-center justify-center max-w-xl mx-auto px-6 py-12 text-center">
      
      <div className="flex flex-col items-center gap-6 w-full">
        {/* Animated brain radar */}
        <div className="relative flex items-center justify-center">
          <div className="w-24 h-24 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary animate-pulse">
            <BrainCircuit className="w-12 h-12 text-primary" />
          </div>
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>

        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Processing Study Deck</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Our pipeline is extracting and parsing concepts from your scan.</p>
        </div>

        {/* Stages Checklist */}
        <div className="w-full glass-panel border rounded-3xl p-6 flex flex-col gap-4 text-left shadow-sm mt-4">
          {stages.map((stage, idx) => (
            <div key={idx} className="flex items-center gap-3.5 py-1">
              {stage.status === 'done' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
              ) : stage.status === 'running' ? (
                <Loader2 className="w-5 h-5 text-primary animate-spin flex-shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-gray-300 dark:text-gray-700 flex-shrink-0" />
              )}
              <span className={`text-sm font-medium ${
                stage.status === 'done' 
                  ? 'text-gray-500 line-through dark:text-gray-500' 
                  : stage.status === 'running'
                  ? 'text-gray-800 dark:text-gray-100 font-bold'
                  : 'text-gray-400 dark:text-gray-600'
              }`}>
                {stage.label}
              </span>
            </div>
          ))}
        </div>

      </div>

    </div>
  );
};
