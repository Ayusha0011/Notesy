import React, { useState, useEffect } from "react";

function OutputSection({ output, isLoggedIn = false }) {
  const [isLoading, setIsLoading] = useState(false);
  const [displayOutput, setDisplayOutput] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);

  const WORD_LIMIT = isLoggedIn ? 1000 : 500;
  const calculateWordCount = (text) => {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  const wordCount = calculateWordCount(displayOutput);
  const progressPercentage = (wordCount / WORD_LIMIT) * 100;

  useEffect(() => {
    if (output && output !== displayOutput) {
      setIsLoading(true);
      setTimeout(() => {
        setDisplayOutput(output);
        setIsLoading(false);
      }, 300);
    }
  }, [output, displayOutput]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(displayOutput);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="bg-white/70 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-100/70 bg-gradient-to-r from-blue-50/80 to-purple-50/80 px-8 py-6 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Generated Output
            </h2>
            <p className="text-gray-600 mt-1">
              AI-generated content will appear below
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full transition-all duration-300 ${
              displayOutput 
                ? 'bg-emerald-500 shadow-lg shadow-emerald-500/30' 
                : isLoading 
                  ? 'bg-amber-500 animate-pulse shadow-lg shadow-amber-500/30' 
                  : 'bg-gray-300'
            }`}></div>
            <span className="text-sm font-semibold text-gray-700">
              {isLoading ? 'Generating...' : displayOutput ? 'Ready' : 'Waiting'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col p-8">
        {/* Text Output Area */}
        <div className="flex-1 relative mb-6">
          <div className="h-full bg-slate-50/50 border border-stone-200 rounded-xl overflow-hidden relative">
            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 border-2 border-emerald-200 border-t-emerald-500 rounded-full animate-spin"></div>
                  <span className="text-slate-600 font-medium text-sm">Generating content...</span>
                </div>
              </div>
            )}

            {/* Content Area */}
            <div className="h-full overflow-y-auto p-6">
              {displayOutput ? (
                <div className="h-full">
                  {/* Content Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-semibold text-gray-700">Generated Summary</span>
                    </div>
                    <button
                      onClick={copyToClipboard}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 ${
                        copySuccess
                          ? 'bg-emerald-100/80 text-emerald-700 border border-emerald-300'
                          : 'bg-white/80 text-gray-700 hover:bg-gray-50 border border-gray-200 hover:border-gray-300 hover:shadow-md'
                      }`}
                    >
                      {copySuccess ? (
                        <>
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Copied!
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  
                  {/* Text Area */}
                  <textarea
                    className="w-full h-full min-h-[400px] p-6 text-gray-700 bg-white/80 backdrop-blur-sm border-0 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all duration-300 rounded-xl placeholder-gray-400 resize-none overflow-hidden"
                    value={displayOutput}
                    onChange={(e) => setDisplayOutput(e.target.value)}
                    placeholder="Your generated content will appear here..."
                  />
                </div>
              ) : (
                /* Empty State */
                <div className="flex flex-col items-center justify-center h-full text-center space-y-8">
                  <div className="relative">
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center shadow-xl">
                      <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  
                  <div className="space-y-3 max-w-md">
                    <h3 className="text-xl font-bold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
                      Ready for Content
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      Add your text or upload a document in the input section, then click "Generate Summary" to see your AI-powered results here.
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      <span>Fast Processing</span>
                    </div>
                    <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                      <span>High Quality</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Character Count Overlay */}
            {displayOutput && (
              <div className="absolute top-4 right-4 z-20">
                <div className="bg-white/90 border border-stone-200 rounded-lg px-3 py-1.5 shadow-sm">
                  <span className="text-xs text-slate-600 font-medium tabular-nums">
                    {displayOutput.length.toLocaleString()} characters
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Statistics Section */}
        {displayOutput && (
          <div className="bg-white/50 rounded-xl p-6 border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-gray-700">Output Statistics</span>
              </div>
              <span className="text-sm text-gray-600 font-mono">
                {wordCount.toLocaleString()} / {WORD_LIMIT.toLocaleString()} words
              </span>
            </div>
            
            <div className="bg-gray-200 rounded-full h-2 mb-6 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  progressPercentage > 90 
                    ? 'bg-gradient-to-r from-red-400 to-red-600' 
                    : progressPercentage > 70
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500'
                    : 'bg-gradient-to-r from-emerald-400 to-blue-500'
                }`}
                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-gray-100 text-center">
                <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Words</div>
                <div className="text-lg font-bold text-gray-800">{wordCount.toLocaleString()}</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-gray-100 text-center">
                <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Characters</div>
                <div className="text-lg font-bold text-gray-800">{displayOutput.length.toLocaleString()}</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-gray-100 text-center">
                <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Paragraphs</div>
                <div className="text-lg font-bold text-gray-800">{displayOutput.split('\n\n').filter(p => p.trim()).length}</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 border border-gray-100 text-center">
                <div className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Lines</div>
                <div className="text-lg font-bold text-gray-800">{displayOutput.split('\n').filter(l => l.trim()).length}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OutputSection;
