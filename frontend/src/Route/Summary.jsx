import React, { useState } from "react";
import InputSection from "../Component/InputSection"; 
import OutputSection from "../Component/OutputSection";

const InputSectionWrapper = ({ onGenerate, isLoggedIn }) => (
  <div className="h-full flex flex-col">
    <InputSection onGenerate={onGenerate} isLoggedIn={isLoggedIn} />
  </div>
);

const OutputSectionWrapper = ({ output, isLoggedIn }) => (
  <div className="h-full flex flex-col">
    <OutputSection output={output} isLoggedIn={isLoggedIn} />
  </div>
);

function Summary() {
  const [output, setOutput] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  const handleGenerate = (generatedOutput) => {
    setOutput(generatedOutput);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 relative overflow-hidden mt-10">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-20 h-20 bg-blue-500 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-16 h-16 bg-purple-500 rounded-full animate-pulse delay-75"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-indigo-500 rounded-full animate-pulse delay-150"></div>
        <div className="absolute top-1/2 right-1/3 w-8 h-8 bg-emerald-500 rounded-full animate-pulse delay-300"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent">
              AI-Powered
            </span>{" "}
            Content Summarizer
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 leading-relaxed max-w-3xl mx-auto">
            Transform your lengthy documents into concise, meaningful summaries with advanced AI technology.
          </p>
          <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <span>Smart Analysis</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Instant Results</span>
            </div>
            <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Multiple Formats</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 w-full mb-12">
          <div className="flex-1 transform transition-all duration-500 hover:-translate-y-1">
            <InputSectionWrapper onGenerate={handleGenerate} isLoggedIn={isLoggedIn} />
          </div>
          <div className="flex-1 transform transition-all duration-500 hover:-translate-y-1">
            <OutputSectionWrapper output={output} isLoggedIn={isLoggedIn} />
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-200/50 shadow-xl p-8 mb-12">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Why Choose Our <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">AI Summarizer</span>?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Lightning Fast</h4>
              <p className="text-gray-600 text-sm">Get summaries in seconds, not minutes</p>
            </div>

            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">AI-Powered</h4>
              <p className="text-gray-600 text-sm">Advanced algorithms ensure accuracy</p>
            </div>

            <div className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Multiple Formats</h4>
              <p className="text-gray-600 text-sm">Support for text and document files</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Summary;
