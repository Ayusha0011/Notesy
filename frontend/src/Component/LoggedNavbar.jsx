import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';

function Navbar() {
  const [time, setTime] = useState(new Date());
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (userData && token) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const handleHomeClick = () => navigate(user ? '/profile' : '/');

  const getUserInitials = (username) => {
    if (!username) return 'U';
    return username.split(' ').map(name => name.charAt(0).toUpperCase()).slice(0, 2).join('');
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setIsProfileDropdownOpen(false);
    navigate("/login");
  };

  const handleProfileClick = () => {
    setIsProfileDropdownOpen(false);
    navigate("/profile");
  };

  return (
    <nav className={`fixed w-full top-0 left-0 z-50 transition-all duration-500 ease-out ${scrolled ? 'bg-white/95 backdrop-blur-lg shadow-xl border-b border-gray-100' : 'bg-white shadow-sm'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div onClick={handleHomeClick} className="flex items-center cursor-pointer group">
            <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
              Notesy
            </div>
            <div className="ml-2 w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse"></div>
          </div>

          <div className="hidden lg:flex items-center space-x-12">
            <Link to="/Dashboard" className="text-gray-700 hover:text-blue-600 font-medium text-lg relative group">
              Home
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 group-hover:w-full transition-all"></span>
            </Link>
            <Link to="/activityplanner" className="text-gray-700 hover:text-blue-600 font-medium text-lg relative group">
              Activity
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 group-hover:w-full transition-all"></span>
            </Link>
            <Link to="/flashcards" className="text-gray-700 hover:text-blue-600 font-medium text-lg relative group">
              Flashcards
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 group-hover:w-full transition-all"></span>
            </Link>
            <Link to="/summary" className="text-gray-700 hover:text-blue-600 font-medium text-lg relative group">
              Summary
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 group-hover:w-full transition-all"></span>
            </Link>

            <div className="px-4 py-2 bg-gray-50 rounded-lg border border-gray-200">
              <span className="text-sm font-mono text-gray-600">{formattedTime}</span>
            </div>

            {user && (
              <div className="relative profile-dropdown">
                <button onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)} className="flex items-center space-x-3 hover:bg-gray-50 rounded-xl p-2 transition-all">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {getUserInitials(user.username)}
                  </div>
                  <span className="font-medium text-gray-700 hidden xl:block">{user.username}</span>
                  <svg className={`w-4 h-4 text-gray-500 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div className={`absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 transition-all transform origin-top-right ${isProfileDropdownOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                  <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50 rounded-t-xl">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                        {getUserInitials(user.username)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{user.username}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                    </div>
                  </div>

                  <div className="py-2">
                    <button onClick={handleProfileClick} className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                      <FaUser className="w-4 h-4" />
                      <span className="font-medium">Your Profile</span>
                    </button>

                    <hr className="my-2 border-gray-100" />

                    <button onClick={handleLogout} className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors">
                      <FaSignOutAlt className="w-4 h-4" />
                      <span className="font-medium">Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
