import React, { useState, useEffect } from 'react';
import { 
  BookOpen, ArrowRight, ArrowLeft, RotateCcw, 
  LogIn, Plus, Sparkles, Loader2, Lightbulb, GraduationCap 
} from 'lucide-react';

function Flashcard() {
  const [inputSummary, setInputSummary] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(true);
  }, []);

  const generateFlashcardsFromSummary = (summaryText) => {
    setIsGenerating(true);
    try {
      const sentences = summaryText.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const cards = [];
      
      sentences.forEach((sentence, i) => {
        const trimmed = sentence.trim();
        if (!trimmed) return;
        
        if (i % 3 === 0) {
          cards.push({ 
            question: `Explain: "${trimmed.substring(0, 50)}..."`, 
            answer: trimmed 
          });
        } else if (i % 3 === 1) {
          const words = trimmed.split(' ');
          if (words.length > 5) {
            const mid = Math.floor(words.length / 2);
            const missing = words[mid];
            const questionText = words.map((w, j) => j === mid ? '______' : w).join(' ');
            cards.push({ 
              question: `Fill in the blank: ${questionText}`, 
              answer: `Missing word: ${missing}. Full sentence: ${trimmed}` 
            });
          } else {
            cards.push({ 
              question: `What does this mean: "${trimmed}"?`, 
              answer: trimmed 
            });
          }
        } else {
          cards.push({ 
            question: `True or False: ${trimmed}`, 
            answer: `True. Explanation: ${trimmed}` 
          });
        }
      });
      
      const finalCards = cards.length ? cards : [{ 
        question: 'What is the main content of this summary?', 
        answer: summaryText 
      }];
      
      setFlashcards(finalCards);
      setCurrentCard(0);
      setIsFlipped(false);
      setShowInput(false);
    } catch (err) {
      console.error(err);
      alert('Error generating flashcards.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFlip = () => setIsFlipped(!isFlipped);
  const handleNext = () => { 
    setIsFlipped(false); 
    setCurrentCard((c) => (c + 1) % flashcards.length); 
  };
  const handlePrev = () => { 
    setIsFlipped(false); 
    setCurrentCard((c) => (c - 1 + flashcards.length) % flashcards.length); 
  };

  const handleGenerateClick = () => { 
    if (inputSummary.trim()) {
      generateFlashcardsFromSummary(inputSummary.trim());
    } else {
      alert('Please enter a summary to generate flashcards!'); 
    }
  };

  const { question, answer } = flashcards[currentCard] || {};

  if (!isLoggedIn) {
    return (
      <div className="h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-3xl shadow-xl p-8 transform hover:scale-105 transition-all duration-300">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="text-3xl text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Login Required</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Sign in to your Notesy account to generate personalized flashcards from your summaries and track your learning progress.
            </p>
            <button 
              onClick={() => window.location.href = "/login"}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              <LogIn />
              Sign In to Continue
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showInput || (!flashcards.length && !isGenerating)) {
    return (
      <div className="h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="text-2xl text-white" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                 Flashcard Generator
              </h1>
              <p className="text-gray-600 text-lg">
                Transform your summaries into interactive study cards
              </p>
            </div>

            {isGenerating && (
              <div className="text-center py-8">
                <div className="inline-flex items-center gap-3 text-blue-600 text-lg">
                  <Loader2 className="animate-spin text-2xl"/>
                  Generating your flashcards...
                </div>
                <div className="mt-4 w-64 bg-gray-200 rounded-full h-2 mx-auto overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-full rounded-full animate-pulse"></div>
                </div>
              </div>
            )}

            {!isGenerating && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                    Paste Your Summary
                  </label>
                  <textarea 
                    value={inputSummary} 
                    onChange={e => setInputSummary(e.target.value)}
                    placeholder="Paste your pre-made summary here to generate flashcards directly... The more detailed your summary, the better the flashcards will be!"
                    className="w-full h-64 p-6 border-2 border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 resize-none text-gray-700 placeholder-gray-400 transition-all duration-200"
                  />
                  <div className="flex items-center justify-between mt-3">
                    <p className="text-sm text-gray-500 flex items-center gap-2">
                      <Lightbulb className="text-yellow-500" />
                      Tip: Clear, complete sentences work best
                    </p>
                    <span className="text-sm text-gray-400">
                      {inputSummary.length} characters
                    </span>
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  <button 
                    onClick={handleGenerateClick} 
                    disabled={!inputSummary.trim()}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-3 text-lg"
                  >
                    <Sparkles />
                    Generate Flashcards
                  </button>
                  
                  {showInput && (
                    <button 
                      onClick={() => {setShowInput(false); setInputSummary('');}} 
                      className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-300 flex items-center gap-3"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-purple-50 flex flex-col">
      <div className="bg-white/80 backdrop-blur-lg border-b border-gray-200/50 p-6 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
              <GraduationCap className="text-xl text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Study Session</h1>
              <p className="text-blue-600">Card {currentCard + 1} of {flashcards.length}</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowInput(true)}
            className="bg-white/60 hover:bg-white/80 text-gray-700 font-semibold py-2 px-4 rounded-lg backdrop-blur-sm border border-gray-300/50 transition-all duration-200 flex items-center gap-2 shadow-sm"
          >
            <Plus />
            New Cards
          </button>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-4xl w-full">
          <div className="mb-8">
            <div className="bg-white/60 rounded-full h-3 overflow-hidden backdrop-blur-sm border border-gray-200/50 shadow-sm">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all duration-500 ease-out shadow-sm"
                style={{ width: `${((currentCard + 1) / flashcards.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-8" style={{ perspective: '1000px' }}>
            <div 
              onClick={handleFlip}
              className={`relative w-full h-96 md:h-[28rem] cursor-pointer transition-transform duration-700 ${isFlipped ? 'transform' : ''}`}
              style={{ 
                transformStyle: 'preserve-3d',
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
              }}
            >
              <div 
                className="absolute inset-0"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="w-full h-full bg-white rounded-3xl shadow-xl border border-gray-200/50 p-8 md:p-12 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mb-6 shadow-lg">
                    <Lightbulb className="text-2xl text-white" />
                  </div>
                  <h2 className="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-4">Question</h2>
                  <p className="text-xl md:text-2xl font-medium text-gray-800 leading-relaxed">
                    {question}
                  </p>
                  <div className="mt-8 text-sm text-gray-500 flex items-center gap-2">
                    <RotateCcw />
                    Click to reveal answer
                  </div>
                </div>
              </div>

              <div 
                className="absolute inset-0"
                style={{ 
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)'
                }}
              >
                <div className="w-full h-full bg-gradient-to-br from-emerald-500 to-green-600 rounded-3xl shadow-xl border border-gray-200/50 p-8 md:p-12 flex flex-col items-center justify-center text-center text-white">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-6">
                    <GraduationCap className="text-2xl text-white" />
                  </div>
                  <h2 className="text-sm font-semibold text-green-100 uppercase tracking-wide mb-4">Answer</h2>
                  <p className="text-xl md:text-2xl font-medium leading-relaxed">
                    {answer}
                  </p>
                  <div className="mt-8 text-sm text-green-100 flex items-center gap-2">
                    <RotateCcw />
                    Click to see question
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6">
            <button 
              onClick={handlePrev}
              disabled={flashcards.length <= 1}
              className="bg-white/70 hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 font-semibold py-3 px-6 rounded-xl backdrop-blur-sm border border-gray-300/50 transition-all duration-200 flex items-center gap-3 text-lg shadow-sm"
            >
              <ArrowLeft />
              Previous
            </button>

            <button 
              onClick={handleFlip}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-3 text-lg"
            >
              <RotateCcw />
              Flip Card
            </button>

            <button 
              onClick={handleNext}
              disabled={flashcards.length <= 1}
              className="bg-white/70 hover:bg-white/90 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 font-semibold py-3 px-6 rounded-xl backdrop-blur-sm border border-gray-300/50 transition-all duration-200 flex items-center gap-3 text-lg shadow-sm"
            >
              Next
              <ArrowRight />
            </button>
          </div>

          <div className="text-center mt-8">
            <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm rounded-full px-6 py-2 border border-gray-300/50 shadow-sm">
              <BookOpen className="text-gray-600" />
              <span className="text-gray-700 font-medium">
                {flashcards.length} cards generated
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg border-t border-gray-200/50 p-6 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => window.location.href = "/dashboard"}
            className="text-gray-600 hover:text-gray-800 transition-colors duration-200 flex items-center gap-2"
          >
            <ArrowLeft />
            Back to Dashboard
          </button>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                setFlashcards([]);
                setShowInput(true);
              }}
              className="bg-white/60 hover:bg-white/80 text-gray-700 font-semibold py-2 px-4 rounded-lg backdrop-blur-sm border border-gray-300/50 transition-all duration-200 flex items-center gap-2 shadow-sm"
            >
              <Plus />
              Generate New
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Flashcard;
