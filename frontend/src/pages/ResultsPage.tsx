import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../hooks/useToast';
import { useSpeech } from '../hooks/useSpeech';
import { 
  BookOpen, 
  HelpCircle, 
  BrainCircuit, 
  Map, 
  MessageSquare, 
  Volume2, 
  VolumeX, 
  Download, 
  Bookmark, 
  Mic, 
  MicOff, 
  Send,
  Eye,
  FileText,
  ChevronLeft,
  ChevronRight,
  Info,
  CheckCircle
} from 'lucide-react';

export const ResultsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  // Custom Speech Integration
  const { 
    isSpeaking, 
    isListening, 
    recognitionText, 
    speak, 
    stopSpeaking, 
    startListening, 
    stopListening 
  } = useSpeech();

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'explanation' | 'summary' | 'quiz' | 'flashcards' | 'mindmap' | 'chat'>('explanation');
  
  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<string, any>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Flashcards State
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Chat State
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Bookmark State
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    fetchResults();
    fetchChatHistory();
  }, [id]);

  useEffect(() => {
    if (recognitionText) {
      setChatInput((prev) => prev + ' ' + recognitionText);
    }
  }, [recognitionText]);

  useEffect(() => {
    // Scroll chat to bottom
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/history/${id}`);
      setData(response.data);
      
      // Load bookmark status from local storage
      const bookmarks = JSON.parse(localStorage.getItem('conceptvision_bookmarks') || '[]');
      setIsBookmarked(bookmarks.includes(Number(id)));

    } catch (error) {
      console.error(error);
      showToast("Could not load study material details.", "error");
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const fetchChatHistory = async () => {
    try {
      const response = await api.get(`/chat/${id}/history`);
      setChatMessages(response.data.messages || []);
    } catch (error) {
      console.error("Failed to load chat history", error);
    }
  };

  const handleToggleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem('conceptvision_bookmarks') || '[]');
    let updated;
    if (isBookmarked) {
      updated = bookmarks.filter((bId: number) => bId !== Number(id));
      showToast("Removed from saved notes.", "info");
    } else {
      updated = [...bookmarks, Number(id)];
      showToast("Saved to your notes library!", "success");
    }
    localStorage.setItem('conceptvision_bookmarks', JSON.stringify(updated));
    setIsBookmarked(!isBookmarked);
  };

  const handleSpeak = (textToSpeak: string) => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speak(textToSpeak);
    }
  };

  // Chat submit
  const handleSendChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', message: userMessage, timestamp: new Date() }]);
    setChatLoading(true);

    try {
      const response = await api.post('/chat', {
        upload_id: Number(id),
        message: userMessage
      });

      setChatMessages(prev => [...prev, {
        role: 'assistant',
        message: response.data.message,
        timestamp: new Date()
      }]);
    } catch (error) {
      showToast("Chat failed. Verify server connection.", "error");
    } finally {
      setChatLoading(false);
    }
  };

  // Quiz evaluation
  const handleQuizOptionChange = (qIdx: string, option: any) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [qIdx]: option }));
  };

  const handleQuizTextChange = (qIdx: string, text: string) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [qIdx]: text }));
  };

  const handleSubmitQuiz = () => {
    if (quizSubmitted) return;

    let score = 0;
    const quiz = data.analysis.quiz;
    let totalQuestions = 0;

    // MCQs
    if (quiz.mcq) {
      quiz.mcq.forEach((q: any, idx: number) => {
        totalQuestions++;
        if (quizAnswers[`mcq_${idx}`] === q.correct_answer) score++;
      });
    }

    // True False
    if (quiz.true_false) {
      quiz.true_false.forEach((q: any, idx: number) => {
        totalQuestions++;
        const answer = quizAnswers[`tf_${idx}`];
        if (answer === q.correct_answer) score++;
      });
    }

    // Fill in the blanks
    if (quiz.fill_blanks) {
      quiz.fill_blanks.forEach((q: any, idx: number) => {
        totalQuestions++;
        const answer = (quizAnswers[`fill_${idx}`] || '').trim().toLowerCase();
        if (answer === q.correct_answer.toLowerCase()) score++;
      });
    }

    // Short answers are self-graded / explanatory, we don't strict-grade them but we count them as reviewed
    const percentage = Math.round((score / totalQuestions) * 100);
    setQuizScore(percentage);
    setQuizSubmitted(true);
    showToast(`Quiz completed! Score: ${percentage}%`, "success");
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  // Export Study Notes to Markdown
  const handleExportMarkdown = () => {
    if (!data) return;
    const explain = data.analysis.explanation;
    const mdContent = `
# ConceptVision Study Guide: ${data.filename}
Generated on: ${new Date(data.upload_time).toLocaleDateString()}

## Simple Explanation
${explain?.simple || ''}

## Academic Detailed Analysis
${explain?.detailed || ''}

## Key Takeaways
${(explain?.points || []).map((p: string) => `- ${p}`).join('\n')}

## Explanatory Examples
${(explain?.examples || []).map((e: string) => `* ${e}`).join('\n')}

## Real World Applications
${(explain?.applications || []).map((a: string) => `* ${a}`).join('\n')}

## Topics Summary
${data.analysis.summary || ''}
    `;

    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.filename.split('.')[0]}_study_notes.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Study notes downloaded successfully!", "success");
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-100px)] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium">Assembling generated resources...</p>
      </div>
    );
  }

  const analysis = data?.analysis || {};
  const isPdf = data?.filename?.split('.').pop()?.toLowerCase() === 'pdf';
  const imageUrl = `http://localhost:8000/uploads/${data?.filename}`;

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 dark:border-gray-800 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold truncate max-w-xl">{data.filename}</h1>
          <p className="text-xs text-gray-400 mt-1">Processed on {new Date(data.upload_time).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleBookmark}
            className={`p-2.5 rounded-xl border transition-all duration-200 ${
              isBookmarked 
                ? 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/10' 
                : 'border-gray-200 dark:border-gray-800 hover:bg-gray-100/50 dark:hover:bg-gray-800/40 text-gray-500'
            }`}
            title="Save Notes"
          >
            <Bookmark className="w-5 h-5" />
          </button>
          
          <button
            onClick={handleExportMarkdown}
            className="px-4 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl font-bold flex items-center gap-2 transition-all duration-200 text-sm"
          >
            <Download className="w-4 h-4" /> Download Markdown
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Uploaded Media Preview */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-card border rounded-3xl p-5 shadow-sm">
            <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-3">Scanned Document Source</h3>
            
            {isPdf ? (
              <div className="p-8 border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 rounded-2xl flex flex-col items-center gap-4 text-center">
                <div className="w-14 h-14 bg-rose-500/10 text-rose-500 flex items-center justify-center rounded-2xl">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-gray-700 dark:text-gray-200 truncate max-w-[200px]">{data.filename}</h4>
                  <p className="text-xs text-gray-400 mt-1">Multi-page PDF file</p>
                </div>
              </div>
            ) : (
              <div className="relative border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 rounded-2xl overflow-hidden flex items-center justify-center aspect-[4/5] hover:shadow-md transition-shadow">
                <img 
                  src={imageUrl} 
                  alt="Scanned Source" 
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    // Fallback in case host issues arise
                    e.currentTarget.src = "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=400";
                  }}
                />
              </div>
            )}
            
            {/* Raw OCR Text Drawer details */}
            <details className="mt-4 border border-gray-100 dark:border-gray-800 rounded-2xl p-4 bg-gray-50/50 dark:bg-gray-900/10">
              <summary className="text-xs font-bold text-gray-500 cursor-pointer outline-none select-none flex items-center gap-2">
                <Eye className="w-3.5 h-3.5" /> View OCR Extracted Text
              </summary>
              <p className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap mt-3 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-3 max-h-48 overflow-y-auto">
                {data.extracted_text || "No text could be OCR processed."}
              </p>
            </details>
          </div>
        </div>

        {/* Right Side: Tabbed Interface */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Tabs bar */}
          <div className="flex gap-1.5 p-1 bg-gray-100/80 dark:bg-gray-900/40 border border-gray-200/50 dark:border-gray-800/80 rounded-2xl overflow-x-auto max-w-full no-scrollbar">
            {(['explanation', 'summary', 'quiz', 'flashcards', 'mindmap', 'chat'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  stopSpeaking(); // Auto stop speech on tab change
                }}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold capitalize whitespace-nowrap transition-all duration-200 ${
                  activeTab === tab 
                    ? 'bg-white dark:bg-gray-800 text-primary shadow-sm' 
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {tab === 'mindmap' ? 'Mind Map' : tab === 'chat' ? 'Ask AI Tutor' : tab}
              </button>
            ))}
          </div>

          {/* Active Tab Panel wrapper */}
          <div className="glass-panel border rounded-3xl p-6 min-h-[400px] shadow-sm">
            
            {/* Explanation Tab */}
            {activeTab === 'explanation' && analysis.explanation && (
              <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-primary" /> Visual AI Explanations
                  </h3>
                  <button
                    onClick={() => handleSpeak(`${analysis.explanation.simple}. Academic analysis: ${analysis.explanation.detailed}`)}
                    className={`p-2 rounded-xl border transition-all duration-200 ${
                      isSpeaking 
                        ? 'bg-rose-500 border-rose-500 text-white animate-pulse' 
                        : 'border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500'
                    }`}
                    title="Read Aloud"
                  >
                    {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex flex-col gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Simple Explanation</h4>
                    <p className="text-sm sm:text-base leading-relaxed bg-primary/5 dark:bg-primary/10 p-4 rounded-2xl border border-primary/10">
                      {analysis.explanation.simple}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Detailed Analysis</h4>
                    <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap p-4 bg-gray-50/50 dark:bg-gray-900/20 border border-gray-100 dark:border-gray-800 rounded-2xl">
                      {analysis.explanation.detailed}
                    </p>
                  </div>

                  {analysis.explanation.points && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Key Takeaways</h4>
                      <ul className="list-disc pl-5 text-sm flex flex-col gap-1.5 leading-relaxed text-gray-600 dark:text-gray-300">
                        {analysis.explanation.points.map((p: string, idx: number) => (
                          <li key={idx}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.explanation.examples && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Illustrative Examples</h4>
                      <ul className="list-disc pl-5 text-sm flex flex-col gap-1.5 leading-relaxed text-gray-600 dark:text-gray-300">
                        {analysis.explanation.examples.map((e: string, idx: number) => (
                          <li key={idx}>{e}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {analysis.explanation.applications && (
                    <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Real-Life Applications</h4>
                      <ul className="list-disc pl-5 text-sm flex flex-col gap-1.5 leading-relaxed text-gray-600 dark:text-gray-300">
                        {analysis.explanation.applications.map((a: string, idx: number) => (
                          <li key={idx}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Summary Tab */}
            {activeTab === 'summary' && analysis.summary && (
              <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" /> Key Topic Summary
                  </h3>
                  <button
                    onClick={() => handleSpeak(analysis.summary)}
                    className={`p-2 rounded-xl border transition-all duration-200 ${
                      isSpeaking 
                        ? 'bg-rose-500 border-rose-500 text-white animate-pulse' 
                        : 'border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500'
                    }`}
                  >
                    {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
                
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap text-gray-700 dark:text-gray-300 bg-gray-50/50 dark:bg-gray-900/20 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl">
                  {analysis.summary}
                </p>
              </div>
            )}

            {/* Quiz Tab */}
            {activeTab === 'quiz' && analysis.quiz && (
              <div className="flex flex-col gap-6">
                <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-primary" /> Custom Practice Quiz
                  </h3>
                  {quizSubmitted && (
                    <span className={`px-4 py-1.5 rounded-xl font-bold text-sm ${
                      quizScore >= 80 ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300' : 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                    }`}>
                      Score: {quizScore}%
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-8 mt-2">
                  
                  {/* MCQs */}
                  {analysis.quiz.mcq && analysis.quiz.mcq.map((q: any, idx: number) => (
                    <div key={`mcq_${idx}`} className="flex flex-col gap-3">
                      <h4 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100">
                        {idx + 1}. {q.question}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-1">
                        {q.options.map((opt: string) => {
                          const isSelected = quizAnswers[`mcq_${idx}`] === opt;
                          const isCorrect = q.correct_answer === opt;
                          let btnStyle = "border-gray-200 dark:border-gray-800 hover:border-primary/55 hover:bg-primary/5";
                          if (isSelected) btnStyle = "border-primary bg-primary/10 text-primary";
                          if (quizSubmitted) {
                            if (isCorrect) btnStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-bold";
                            else if (isSelected) btnStyle = "border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-300";
                            else btnStyle = "border-gray-100 dark:border-gray-800 opacity-60";
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => handleQuizOptionChange(`mcq_${idx}`, opt)}
                              disabled={quizSubmitted}
                              className={`p-3 rounded-xl border text-left text-sm transition-all duration-200 ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && q.explanation && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-start gap-1">
                          <Info className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                          <span><strong>Explanation:</strong> {q.explanation}</span>
                        </p>
                      )}
                    </div>
                  ))}

                  {/* True False */}
                  {analysis.quiz.true_false && analysis.quiz.true_false.map((q: any, idx: number) => (
                    <div key={`tf_${idx}`} className="flex flex-col gap-3">
                      <h4 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100">
                        {analysis.quiz.mcq?.length + idx + 1}. {q.question}
                      </h4>
                      <div className="flex gap-4 pl-1">
                        {[true, false].map((val) => {
                          const isSelected = quizAnswers[`tf_${idx}`] === val;
                          const isCorrect = q.correct_answer === val;
                          let btnStyle = "border-gray-200 dark:border-gray-800 hover:border-primary/55";
                          if (isSelected) btnStyle = "border-primary bg-primary/10 text-primary";
                          if (quizSubmitted) {
                            if (isCorrect) btnStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-bold";
                            else if (isSelected) btnStyle = "border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-300";
                            else btnStyle = "border-gray-100 dark:border-gray-800 opacity-60";
                          }
                          return (
                            <button
                              key={val ? 'true' : 'false'}
                              type="button"
                              onClick={() => handleQuizOptionChange(`tf_${idx}`, val)}
                              disabled={quizSubmitted}
                              className={`px-6 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 ${btnStyle}`}
                            >
                              {val ? 'True' : 'False'}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && q.explanation && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-start gap-1">
                          <Info className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                          <span><strong>Explanation:</strong> {q.explanation}</span>
                        </p>
                      )}
                    </div>
                  ))}

                  {/* Fill in the blanks */}
                  {analysis.quiz.fill_blanks && analysis.quiz.fill_blanks.map((q: any, idx: number) => {
                    const totalPrev = (analysis.quiz.mcq?.length || 0) + (analysis.quiz.true_false?.length || 0);
                    const isCorrect = (quizAnswers[`fill_${idx}`] || '').trim().toLowerCase() === q.correct_answer.toLowerCase();
                    return (
                      <div key={`fill_${idx}`} className="flex flex-col gap-3">
                        <h4 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100">
                          {totalPrev + idx + 1}. {q.question}
                        </h4>
                        <div className="pl-1">
                          <input
                            type="text"
                            placeholder="Type your answer here..."
                            disabled={quizSubmitted}
                            value={quizAnswers[`fill_${idx}`] || ''}
                            onChange={(e) => handleQuizTextChange(`fill_${idx}`, e.target.value)}
                            className={`px-4 py-2.5 max-w-sm w-full rounded-xl border outline-none text-sm transition-all duration-200 bg-white/50 dark:bg-gray-900/40 ${
                              quizSubmitted
                                ? isCorrect
                                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-bold'
                                  : 'border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-300'
                                : 'border-gray-200 dark:border-gray-800 focus:border-primary'
                            }`}
                          />
                        </div>
                        {quizSubmitted && (
                          <div className="flex flex-col gap-1 text-xs">
                            <span className="text-gray-500 dark:text-gray-400">Correct Answer: <strong className="text-emerald-600 dark:text-emerald-400">{q.correct_answer}</strong></span>
                            {q.explanation && (
                              <p className="text-gray-500 dark:text-gray-400 flex items-start gap-1 mt-0.5">
                                <Info className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                                <span><strong>Explanation:</strong> {q.explanation}</span>
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Short Answer Questions */}
                  {analysis.quiz.short_answer && analysis.quiz.short_answer.map((q: any, idx: number) => {
                    const totalPrev = (analysis.quiz.mcq?.length || 0) + (analysis.quiz.true_false?.length || 0) + (analysis.quiz.fill_blanks?.length || 0);
                    return (
                      <div key={`short_${idx}`} className="flex flex-col gap-3">
                        <h4 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100">
                          {totalPrev + idx + 1}. {q.question}
                        </h4>
                        <div className="pl-1">
                          <textarea
                            placeholder="Write your explanation here..."
                            rows={3}
                            disabled={quizSubmitted}
                            value={quizAnswers[`short_${idx}`] || ''}
                            onChange={(e) => handleQuizTextChange(`short_${idx}`, e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/40 outline-none text-sm focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
                          />
                        </div>
                        {quizSubmitted && (
                          <div className="bg-primary/5 dark:bg-primary/10 border border-primary/10 p-4 rounded-2xl flex flex-col gap-2 mt-1">
                            <span className="text-xs font-bold text-primary uppercase tracking-wider">Suggested Answer Model:</span>
                            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-medium">{q.suggested_answer}</p>
                            {q.explanation && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1"><strong>Grading Rubric:</strong> {q.explanation}</p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Submit / Reset Actions */}
                  <div className="border-t border-gray-100 dark:border-gray-800 pt-6 flex gap-4">
                    {!quizSubmitted ? (
                      <button
                        type="button"
                        onClick={handleSubmitQuiz}
                        className="px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold text-sm shadow-md transition-colors"
                      >
                        Submit Answers
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="px-6 py-3 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl font-bold text-sm transition-colors"
                      >
                        Retake Quiz
                      </button>
                    )}
                  </div>

                </div>
              </div>
            )}

            {/* Flashcards Tab */}
            {activeTab === 'flashcards' && analysis.flashcards && (
              <div className="flex flex-col items-center justify-center gap-8 py-6">
                
                <div className="text-center">
                  <h3 className="text-xl font-bold flex items-center gap-2 justify-center">
                    <BookOpen className="w-5 h-5 text-primary" /> Visual Study Cards
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">Click the card to reveal definitions and solutions.</p>
                </div>

                {/* 3D Flippable Flashcard */}
                <div 
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="w-full max-w-lg aspect-[5/3] cursor-pointer perspective-1000 group"
                >
                  <div className={`w-full h-full relative transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                    
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden bg-gradient-to-tr from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border-2 border-primary/20 dark:border-primary/10 p-8 rounded-3xl flex flex-col justify-between shadow-lg">
                      <span className="text-xs font-bold text-primary uppercase tracking-wider">Concept Card</span>
                      <div className="flex-grow flex items-center justify-center text-center">
                        <p className="text-xl sm:text-2xl font-extrabold text-gray-800 dark:text-gray-100 leading-snug">
                          {analysis.flashcards[currentCardIdx]?.front}
                        </p>
                      </div>
                      <span className="text-xs text-gray-400 text-right">Click to flip</span>
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-tr from-primary to-primary-dark p-8 rounded-3xl flex flex-col justify-between text-white shadow-lg">
                      <span className="text-xs font-bold uppercase tracking-wider text-white/70">Explanation</span>
                      <div className="flex-grow flex items-center justify-center text-center overflow-y-auto max-h-40">
                        <p className="text-base sm:text-lg leading-relaxed font-semibold">
                          {analysis.flashcards[currentCardIdx]?.back}
                        </p>
                      </div>
                      <span className="text-xs text-white/50 text-right">Click to flip</span>
                    </div>

                  </div>
                </div>

                {/* Pagination Controls */}
                <div className="flex items-center gap-6 mt-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFlipped(false);
                      setCurrentCardIdx((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={currentCardIdx === 0}
                    className="p-2.5 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors disabled:opacity-30"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-sm font-bold text-gray-500">
                    {currentCardIdx + 1} / {analysis.flashcards.length}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFlipped(false);
                      setCurrentCardIdx((prev) => Math.min(analysis.flashcards.length - 1, prev + 1));
                    }}
                    disabled={currentCardIdx === analysis.flashcards.length - 1}
                    className="p-2.5 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors disabled:opacity-30"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

              </div>
            )}

            {/* Mind Map Tab */}
            {activeTab === 'mindmap' && analysis.mindmap && (
              <div className="flex flex-col gap-6">
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" /> Visual Concept Branches
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">Structured mental relationships map for this topic.</p>
                </div>

                {/* Conceptual mindmap drawing block */}
                <div className="p-6 bg-gray-50/50 dark:bg-gray-900/10 border border-gray-100 dark:border-gray-800 rounded-3xl flex flex-col gap-8 relative overflow-hidden">
                  
                  {/* Central Node */}
                  <div className="mx-auto px-6 py-4 bg-gradient-to-r from-primary to-accent text-white rounded-2xl shadow-md font-bold text-lg max-w-sm text-center border-4 border-white/20">
                    {analysis.mindmap.topic}
                  </div>

                  {/* Connection lines visual mockup */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                    
                    {analysis.mindmap.branches && analysis.mindmap.branches.map((branch: any, bIdx: number) => (
                      <div key={bIdx} className="glass-card border border-primary/10 p-5 rounded-2xl relative flex flex-col gap-3 hover:shadow-md transition-shadow">
                        <span className="text-xs font-bold text-primary uppercase tracking-wider border-b border-gray-100 dark:border-gray-800/80 pb-2 flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-primary" /> {branch.name}
                        </span>
                        
                        <ul className="flex flex-wrap gap-2 pt-1">
                          {branch.items && branch.items.map((item: string, iIdx: number) => (
                            <li 
                              key={iIdx} 
                              className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs font-semibold hover:bg-primary/5 hover:text-primary dark:hover:text-white transition-colors border border-gray-200/50 dark:border-gray-700/50"
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                </div>
              </div>
            )}

            {/* Ask AI Chat Tab */}
            {activeTab === 'chat' && (
              <div className="flex flex-col h-[480px]">
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3 flex justify-between items-center flex-shrink-0">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-primary" /> Contextual AI Tutor
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">Queries are restricted strictly to this scanned document content.</p>
                  </div>
                </div>

                {/* Conversation Box */}
                <div className="flex-grow overflow-y-auto p-4 flex flex-col gap-4 max-h-[340px] my-3 border border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-900/5 rounded-2xl scrollbar-thin">
                  {chatMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 gap-2 px-6">
                      <BrainCircuit className="w-10 h-10 text-gray-300 dark:text-gray-700" />
                      <p className="text-sm font-semibold">Start your tutoring session</p>
                      <p className="text-xs max-w-xs">Ask specific questions about the formulas, handwriting text, or science principles visible in your scan.</p>
                    </div>
                  ) : (
                    chatMessages.map((msg, idx) => (
                      <div 
                        key={idx} 
                        className={`flex flex-col max-w-[80%] rounded-2xl p-4.5 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'self-end bg-primary text-white rounded-tr-none'
                            : 'self-start bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-tl-none border border-gray-200/50 dark:border-gray-700/40'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.message}</p>
                      </div>
                    ))
                  )}

                  {chatLoading && (
                    <div className="self-start bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-2xl rounded-tl-none border border-gray-200/50 dark:border-gray-700/40 p-4.5 max-w-[80%] flex items-center gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Chat Form */}
                <form onSubmit={handleSendChat} className="flex gap-2 flex-shrink-0">
                  <div className="relative flex-grow">
                    <input
                      type="text"
                      placeholder="Ask the AI Tutor a follow up..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="w-full pl-4 pr-11 py-3 bg-white/50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-800 rounded-xl outline-none text-sm focus:border-primary transition-all duration-200"
                    />
                    
                    {/* Speech to text triggers */}
                    <button
                      type="button"
                      onClick={isListening ? stopListening : startListening}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-colors ${
                        isListening 
                          ? 'bg-rose-500 text-white animate-pulse' 
                          : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
                      }`}
                      title={isListening ? 'Stop Listening' : 'Dictate Question'}
                    >
                      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={!chatInput.trim() || chatLoading}
                    className="p-3 bg-primary hover:bg-primary-dark text-white rounded-xl shadow-md transition-colors disabled:opacity-40"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
