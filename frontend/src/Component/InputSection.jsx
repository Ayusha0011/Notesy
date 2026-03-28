import React, { useState } from "react";
import { MdSummarize } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { FaFileUpload, FaLayerGroup, FaLock } from "react-icons/fa";
import mammoth from "mammoth";

const API_URL = "http://127.0.0.1:5000";

function InputSection({ onGenerate, isLoggedIn = false }) {
  const [inputText, setInputText] = useState("");
  const [fileError, setFileError] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const navigate = useNavigate();

  const WORD_LIMIT = isLoggedIn ? 5000 : 1000;

  const calculateWordCount = (text) =>
    text.trim().split(/\s+/).filter(word => word.length > 0).length;

  const handleInputChange = (e) => {
    const text = e.target.value;
    const count = calculateWordCount(text);
    setWordCount(count);
    if (count <= WORD_LIMIT) {
      setInputText(text);
      setFileError("");
    } else {
      setFileError(`Text exceeds ${WORD_LIMIT.toLocaleString()} words.`);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!isLoggedIn) {
      setFileError("Please log in to upload files.");
      return;
    }

    const isValidType = file.name.endsWith(".docx");
    const isValidSize = file.size <= 2 * 1024 * 1024;
    if (!isValidType) {
      setFileError("Only .docx files are allowed.");
      return;
    }
    if (!isValidSize) {
      setFileError("File must be 2MB or less.");
      return;
    }

    setIsProcessingFile(true);
    setFileError("");

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const extractedText = result.value;

      if (!extractedText.trim()) {
        setFileError("No text content found in the document.");
        setIsProcessingFile(false);
        return;
      }

      const count = calculateWordCount(extractedText);
      if (count > WORD_LIMIT) {
        setFileError(
          `Extracted text exceeds ${WORD_LIMIT.toLocaleString()} words. Please use a smaller document.`
        );
        setIsProcessingFile(false);
        return;
      }

      setWordCount(count);
      setInputText(extractedText);
      setFileError("");
    } catch (error) {
      console.error("Error processing DOCX file:", error);
      setFileError(
        "Failed to process the DOCX file. Please ensure it's a valid document."
      );
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleGenerate = async () => {
    if (!inputText.trim() || isGenerating) return;

    setIsGenerating(true);
    setFileError("");

    try {
      const requestData = { text: inputText };
      const response = await fetch(`${API_URL}/summarize`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      if (data.summary && data.summary.trim()) {
        onGenerate(data.summary);
        setFileError("");
      } else if (data.error) {
        onGenerate("Error: " + data.error);
        setFileError("API Error: " + data.error);
      } else {
        onGenerate("Error: No summary generated");
        setFileError("Server did not return a summary");
      }
    } catch (error) {
      onGenerate(`Error: ${error.message}`);
      setFileError(`Connection failed: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFlashcard = () => {
    if (!isLoggedIn) {
      setFileError("Please log in to access flashcard generation.");
      return;
    }
    navigate("/flashcards");
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    setIsDragging(true);
  };
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isLoggedIn) {
      setFileError("Please log in to upload files.");
      return;
    }
    const file = e.dataTransfer.files[0];
    if (file) {
      await handleFileChange({ target: { files: [file] } });
    }
  };

  const progressPercentage = (wordCount / WORD_LIMIT) * 100;

  const buttons = [
    {
      onClick: handleGenerate,
      icon: MdSummarize,
      text: isGenerating ? "Generating..." : "Generate Summary",
      color: "blue",
      disabled: !inputText.trim() || wordCount > WORD_LIMIT || isGenerating,
    },
    {
      onClick: handleFlashcard,
      icon: FaLayerGroup,
      text: "Create Flashcards",
      color: "purple",
      disabled: !inputText.trim() || !isLoggedIn,
    },
  ];

  return (
    <div className="bg-white/70 backdrop-blur-sm border border-gray-200/50 rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300">
      <div className="border-b border-gray-100/70 bg-gradient-to-r from-blue-50/80 to-purple-50/80 px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Content Input
            </h2>
            <p className="text-gray-600 mt-1">
              Add your text or upload documents to get started
            </p>
          </div>
          {isLoggedIn && (
            <div className="relative">
              <input
                type="file"
                accept=".docx"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={isProcessingFile}
              />
              <button
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-300 ${
                  isProcessingFile
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-300 hover:border-gray-400 hover:shadow-md'
                }`}
                disabled={isProcessingFile}
              >
                <FaFileUpload className={`text-sm ${isProcessingFile ? 'animate-spin' : ''}`} />
                <span className="text-sm font-medium">
                  {isProcessingFile ? 'Processing...' : 'Upload DOCX'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="p-8 relative">
        <textarea
          rows="20"
          className="w-full h-full min-h-[500px] max-h-[500px] p-6 bg-white/80 backdrop-blur-sm border-0 resize-none text-gray-700 placeholder-gray-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all duration-300 rounded-xl"
          placeholder={isLoggedIn ? "Paste content here or drag and drop a DOCX file..." : "Paste content here to get started..."}
          value={inputText}
          onChange={handleInputChange}
          onDragOver={isLoggedIn ? handleDragOver : undefined}
          onDragLeave={isLoggedIn ? handleDragLeave : undefined}
          onDrop={isLoggedIn ? handleDrop : undefined}
          disabled={isGenerating}
        />

        {inputText && (
          <div className="mt-4 mb-2">
            <div className="flex justify-between items-center mb-2">
              <span className={`text-sm font-mono ${
                wordCount > WORD_LIMIT ? 'text-red-600' : 'text-gray-600'
              }`}>
                {wordCount.toLocaleString()} / {WORD_LIMIT.toLocaleString()} words
              </span>
            </div>
            
            <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`absolute left-0 top-0 h-full rounded-full transition-all duration-300 ${
                  progressPercentage > 100 
                    ? 'bg-gradient-to-r from-red-400 to-red-600' 
                    : progressPercentage > 80
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500'
                    : 'bg-gradient-to-r from-emerald-400 to-blue-500'
                }`}
                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
              ></div>
            </div>
            
            {wordCount > WORD_LIMIT && (
              <p className="text-red-600 text-sm mt-1">
                 Exceeds word limit by {(wordCount - WORD_LIMIT).toLocaleString()} words
              </p>
            )}
          </div>
        )}

        {fileError && (
          <div className="mb-6 p-4 bg-red-50/80 backdrop-blur-sm border-l-4 border-red-400 rounded-lg">
            <p className="text-red-700 font-medium">{fileError}</p>
          </div>
        )}

        <div className="border-t border-gray-100/70 pt-6">
          <div className="flex flex-wrap gap-4 justify-end">
            {buttons.map((button, index) => {
              const Icon = button.icon;
              const isDisabled = button.disabled;
              const colorClasses = {
                blue: {
                  enabled: 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl',
                  disabled: 'bg-gray-100 text-gray-400 border border-gray-200'
                },
                purple: {
                  enabled: 'bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white shadow-lg hover:shadow-xl',
                  disabled: 'bg-gray-100 text-gray-400 border border-gray-200'
                }
              };
              
              return (
                <div key={index} className="relative">
                  <button
                    onClick={button.onClick}
                    disabled={isDisabled}
                    className={`group relative flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                      isDisabled
                        ? colorClasses[button.color].disabled + ' cursor-not-allowed'
                        : colorClasses[button.color].enabled + ' transform hover:scale-105 active:scale-95'
                    }`}
                  >
                    <Icon className={`text-lg ${isGenerating && index === 0 ? 'animate-spin' : ''}`} />
                    <span>{button.text}</span>
                    {button.disabled && !isLoggedIn && <FaLock className="text-sm ml-1" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default InputSection;
