import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage?.getItem("token");
    const userData = localStorage?.getItem("user");

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch {
        setUser({ email: "demo@notesy.com", username: "DemoUser" });
      }
    } else {
      setUser({ email: "demo@notesy.com", username: "DemoUser" });
    }
    setLoading(false);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const QuickActionCard = ({ icon: Icon, title, description, onClick, color }) => (
    <div 
      onClick={onClick}
      className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group hover:-translate-y-1"
    >
      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
        <Icon />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
        {title}
      </h3>
      <p className="text-gray-600 group-hover:text-gray-700 transition-colors leading-relaxed">
        {description}
      </p>
    </div>
  );

  const SummaryIcon = () => (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );

  const FlashcardIcon = () => (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );

  const ActivityIcon = () => (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  );

  const SettingsIcon = () => (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-16 mt-20">
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 rounded-2xl p-10 text-white relative overflow-hidden">
            <div className="absolute top-4 right-4 opacity-20">
              <div className="w-32 h-32 bg-white rounded-full blur-xl"></div>
            </div>
            <div className="absolute bottom-4 left-4 opacity-20">
              <div className="w-24 h-24 bg-white rounded-full blur-xl"></div>
            </div>
            <div className="relative z-10 text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {getGreeting()}, {user?.username || user?.email?.split('@')[0] || 'Learner'}! 👋
              </h1>
              <p className="text-xl text-blue-100 mb-6 max-w-2xl mx-auto">
                Welcome to Notesy. Choose what you'd like to do today.
              </p>
              <div className="flex justify-center items-center space-x-4 text-blue-100">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>Online</span>
                </div>
                <div className="text-blue-200">•</div>
                <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">What would you like to do?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <QuickActionCard
              icon={SummaryIcon}
              title="Generate Summary"
              description="Upload documents and create intelligent summaries to help you understand key concepts quickly."
              onClick={() => navigate("/summary")}
              color="from-blue-500 to-indigo-600"
            />
            <QuickActionCard
              icon={FlashcardIcon}
              title="Create Flashcards"
              description="Transform your study materials into interactive flashcards for effective memorization and review."
              onClick={() => navigate("/flashcards")}
              color="from-purple-500 to-pink-600"
            />
            <QuickActionCard
              icon={ActivityIcon}
              title="Plan Activities"
              description="Organize and schedule your learning activities to stay on track with your study goals."
              onClick={() => navigate("/activities")}
              color="from-green-500 to-emerald-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
