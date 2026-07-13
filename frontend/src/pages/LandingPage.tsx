import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Upload, 
  Search, 
  Image, 
  Plus, 
  HelpCircle, 
  FileText, 
  BrainCircuit, 
  MessageSquareCode, 
  Activity, 
  Volume2, 
  Languages, 
  Cpu,
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { motion } from 'framer-motion';

export const LandingPage: React.FC = () => {

  const features = [
    { name: 'Image Upload', desc: 'Drag-and-drop or capture lecture notes, equations, and diagrams instantly.', icon: Upload },
    { name: 'OCR Text Extraction', desc: 'Powerful local OCR reading text blocks from printed sheets and messy handwriting.', icon: FileText },
    { name: 'Diagram Detection', desc: 'YOLOv8 layout parser identifies graphs, flowcharts, and circuit systems.', icon: Image },
    { name: 'Equation Recognition', desc: 'Segments complex mathematical formulations and science expressions.', icon: Plus },
    { name: 'AI Explanation', desc: 'Translates visual elements and formulas into clear, step-by-step concepts.', icon: BrainCircuit },
    { name: 'Summary Generator', desc: 'Condenses multi-page lecture layouts into highly focused study highlights.', icon: Search },
    { name: 'Quiz Generator', desc: 'Tests yourself with dynamic Multiple Choice, True/False, and Blank questions.', icon: HelpCircle },
    { name: 'Flashcard Generator', desc: 'Interactive visual study sets complete with smooth flip transitions.', icon: BookOpen },
    { name: 'Mind Map Generator', desc: 'Builds tree concept diagrams to study hierarchy and structural flows.', icon: Activity },
    { name: 'AI Chat Assistant', desc: 'Answers contextual follow-up questions tied strictly to uploaded notes.', icon: MessageSquareCode },
    { name: 'Voice Output', desc: 'Converts explanation summaries into interactive speech (text-to-speech).', icon: Volume2 },
    { name: 'Multi-language Support', desc: 'Explains complex topics in multiple regional study formats.', icon: Languages }
  ];

  const steps = [
    { step: '01', title: 'Upload Image', desc: 'Upload PNG/JPEG notes or capture a snapshot with your device camera.' },
    { step: '02', title: 'Computer Vision Processing', desc: 'OpenCV filters the page and YOLOv8 detects diagrams, plots, and equations.' },
    { step: '03', title: 'OCR Extraction', desc: 'EasyOCR parses text strings, mathematical scripts, and handwritten notes.' },
    { step: '04', title: 'Generative AI Understanding', desc: 'Google Gemini maps the parsed layout context and visual concepts.' },
    { step: '05', title: 'Interactive Study Suite', desc: 'Generates quizzes, flashcards, mind maps, explanations, and responds to live chat.' }
  ];

  return (
    <div className="relative overflow-x-hidden">
      
      {/* Background Orbs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10 animate-pulse"></div>
      <div className="absolute top-80 right-1/4 w-96 h-96 bg-accent/15 rounded-full blur-[120px] -z-10"></div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 text-center md:text-left flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 flex flex-col gap-6">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 dark:bg-primary/25 rounded-full border border-primary/20 text-primary dark:text-primary/90 text-sm font-semibold w-fit mx-auto md:mx-0 shadow-sm"
          >
            <Cpu className="w-4 h-4" /> Next-Generation Learning Assistant
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight"
          >
            ConceptVision <span className="gradient-text">AI</span>
          </motion.h1>

          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg sm:text-xl font-medium text-gray-500 dark:text-gray-400"
          >
            Smart Learning Assistant using Computer Vision and Generative AI
          </motion.h2>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed max-w-xl"
          >
            Upload educational images including handwritten notes, textbook pages, diagrams, graphs, laboratory experiments, and mathematical equations. The platform extracts, understands, and explains the content using Computer Vision and Generative AI.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex items-center justify-center md:justify-start gap-4 mt-4"
          >
            <Link to="/register" className="px-7 py-3.5 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/25 transition-all duration-200">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="px-7 py-3.5 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl font-bold transition-all duration-200">
              Try Demo
            </Link>
          </motion.div>
        </div>

        {/* Hero Illustration */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="flex-1 relative"
        >
          <div className="w-full max-w-lg mx-auto aspect-square rounded-3xl bg-gradient-to-tr from-primary/20 to-accent/20 border border-white/20 p-8 flex items-center justify-center shadow-2xl relative overflow-hidden backdrop-blur-sm">
            <div className="absolute inset-0 bg-cover opacity-15 mix-blend-overlay"></div>
            
            {/* Mock Floating Tech Elements */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute top-10 left-10 p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white"><FileText className="w-4 h-4" /></div>
              <span className="text-xs font-semibold">OCR Processed</span>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
              className="absolute bottom-12 right-6 p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white"><BrainCircuit className="w-4 h-4" /></div>
              <span className="text-xs font-semibold">Gemini Analyzed</span>
            </motion.div>

            <motion.div 
              animate={{ x: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="absolute top-1/2 right-10 p-3 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center text-white"><Image className="w-4 h-4" /></div>
              <span className="text-xs font-semibold">YOLOv8 Diagram</span>
            </motion.div>

            {/* Central Circle */}
            <div className="w-48 h-48 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-xl border-4 border-white/20">
              <BrainCircuit className="w-20 h-20 text-white animate-pulse" />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gray-50/50 dark:bg-gray-900/20 border-y border-gray-100 dark:border-gray-800/40 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16 flex flex-col gap-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold">Features Suite</h2>
            <p className="text-gray-500 dark:text-gray-400">Everything you need to turn raw images and handwritten homework into interactive knowledge systems.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.name}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="glass-card p-6 rounded-2xl border flex flex-col gap-4 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary dark:text-primary-light">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">{feat.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feat.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-xl mx-auto mb-20 flex flex-col gap-3">
          <h2 className="text-3xl sm:text-4xl font-extrabold">How It Works</h2>
          <p className="text-gray-500 dark:text-gray-400">The seamless progression from educational capture to generative analytics.</p>
        </div>

        <div className="relative">
          {/* Vertical Connecting Line on desktop */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-accent to-primary/20 -translate-x-1/2 -z-10"></div>

          <div className="flex flex-col gap-12 lg:gap-0">
            {steps.map((st, index) => {
              const isEven = index % 2 === 0;
              return (
                <div key={st.step} className={`flex flex-col lg:flex-row items-center justify-between w-full lg:mb-12 last:mb-0 ${isEven ? '' : 'lg:flex-row-reverse'}`}>
                  
                  {/* Text panel */}
                  <div className="flex-1 lg:max-w-[45%] bg-white dark:bg-gray-800/40 p-6 rounded-2xl border border-gray-100 dark:border-gray-800/60 shadow-sm glass-card">
                    <span className="text-primary font-bold text-sm tracking-wider uppercase mb-1 block">Step {st.step}</span>
                    <h3 className="text-xl font-bold mb-2">{st.title}</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{st.desc}</p>
                  </div>

                  {/* Spacer or Middle Pin */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold shadow-lg border-4 border-white dark:border-gray-950 z-10 my-4 lg:my-0">
                    {st.step}
                  </div>

                  {/* Placeholder block */}
                  <div className="hidden lg:block flex-1 lg:max-w-[45%]"></div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-20 bg-gradient-to-r from-primary/10 to-accent/15 border-t border-gray-100 dark:border-gray-800 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 flex flex-col gap-6 items-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">Ready to Transform Your Study Guides?</h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-xl leading-relaxed">
            Register for ConceptVision AI today, scan mathematical formula grids, analyze scientific experiments, and boost your learning potential.
          </p>
          <Link to="/register" className="px-8 py-4 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/25 transition-all duration-200 mt-2">
            Create Free Account <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
