import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const [activeFeature, setActiveFeature] = useState(0);
  const [activeFAQ, setActiveFAQ] = useState(null);
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/signup");
  };

  const FlashcardIcon = () => (
    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );

  const DocumentIcon = () => (
    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v12M6 12h12" />
    </svg>
  );

  const PlannerIcon = () => (
    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3M16 7V3M3 11h18M5 19h14a2 2 0 002-2V7H3v10a2 2 0 002 2z" />
    </svg>
  );

  const features = [
    {
      icon: DocumentIcon,
      title: "Summary Generator",
      description: "Upload DOCX or text files and get clear, concise summaries to save study time.",
      color: "from-blue-500 to-indigo-600",
    },
    {
      icon: FlashcardIcon,
      title: "Flashcards",
      description: "Automatically create flashcards from your summaries to reinforce learning and memory.",
      color: "from-purple-500 to-pink-600",
    },
    {
      icon: PlannerIcon,
      title: "Activity Planner",
      description: "Plan your study sessions and track progress with the integrated activity planner.",
      color: "from-green-500 to-emerald-600",
    },
  ];

  return (
    <div className="flex flex-col items-center min-h-screen bg-white">
      <div className="w-full bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 text-center pt-32 pb-20 relative z-10">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent animate-gradient">
              Notesy
            </span>{" "}
            <br className="md:hidden" />
            <span className="text-gray-800">– Your Learning Tool</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-12 leading-relaxed max-w-4xl mx-auto">
            Upload text or DOCX files to generate summaries, flashcards, and plan your study activities.
          </p>
          <button
            onClick={handleGetStarted}
            className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-xl rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105"
          >
            Get Started Free
          </button>
        </div>
      </div>

      <div className="w-full py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Features
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Summaries, flashcards, and an activity planner – everything to enhance your learning experience.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-6 max-w-6xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index} 
                className="group p-8 bg-white rounded-2xl border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer relative overflow-hidden"
                onClick={() => setActiveFeature(index)}
              >
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg group-hover:shadow-xl`}>
                  <Icon />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Home;
