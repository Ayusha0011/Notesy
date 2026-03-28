import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaBars, FaTimes, FaUserCircle } from 'react-icons/fa';

function Navbar() {
  const [time, setTime] = useState(new Date());
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const simulatedUser = null;
    setUser(simulatedUser);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const handleHomeClick = () => navigate(user ? '/dashboard' : '/');

  return (
    <nav
      className={`fixed w-full top-0 left-0 z-50 transition-all duration-500 ease-out ${
        scrolled 
          ? 'bg-white/95 backdrop-blur-lg shadow-xl border-b border-gray-100' 
          : 'bg-white shadow-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          <div
            onClick={handleHomeClick}
            className="flex items-center cursor-pointer group"
          >
            <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
              Notesy
            </div>
            <div className="ml-2 w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse"></div>
          </div>

          <div className="hidden lg:flex items-center space-x-12">
            <Link 
              to="/" 
              className="text-gray-700 hover:text-blue-600 font-medium text-lg transition-colors duration-300 relative group"
            >
              Home
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 group-hover:w-full transition-all duration-300"></span>
            </Link>

           

           
            <div className="px-4 py-2 bg-gray-50 rounded-lg border border-gray-200">
              <span className="text-sm font-mono text-gray-600">{formattedTime}</span>
            </div>

          
            {!user ? (
              <div className="flex items-center space-x-4">
                <Link to="/login">
                  <button className="px-6 py-2.5 text-gray-700 hover:text-blue-600 font-medium text-lg transition-colors duration-300 hover:bg-gray-50 rounded-lg">
                    Login
                  </button>
                </Link>
                <Link to="/signup">
                  <button className="px-8 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">
                    Sign Up
                  </button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-3 px-4 py-2 bg-gray-50 rounded-lg">
                <FaUserCircle className="text-2xl text-blue-600" />
                <span className="font-medium text-gray-700">{user.username}</span>
              </div>
            )}
          </div>

          
          <button 
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200" 
            onClick={toggleMenu}
          >
            {isMenuOpen ? (
              <FaTimes className="text-2xl text-gray-700" />
            ) : (
              <FaBars className="text-2xl text-gray-700" />
            )}
          </button>
        </div>


        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isMenuOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="py-6 space-y-1 border-t border-gray-100">
            <Link 
              to="/" 
              onClick={toggleMenu} 
              className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-gray-50 font-medium text-lg rounded-lg transition-all duration-200"
            >
              Home
            </Link>
            <Link 
              to="/about" 
              onClick={toggleMenu} 
              className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-gray-50 font-medium text-lg rounded-lg transition-all duration-200"
            >
              About Us
            </Link>
            <Link 
              to="/features" 
              onClick={toggleMenu} 
              className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-gray-50 font-medium text-lg rounded-lg transition-all duration-200"
            >
              Features
            </Link>
            <Link 
              to="/contact" 
              onClick={toggleMenu} 
              className="block px-4 py-3 text-gray-700 hover:text-blue-600 hover:bg-gray-50 font-medium text-lg rounded-lg transition-all duration-200"
            >
              Contact Us
            </Link>

            <div className="px-4 py-3">
              <div className="inline-block px-4 py-2 bg-gray-50 rounded-lg border border-gray-200">
                <span className="text-sm font-mono text-gray-600">{formattedTime}</span>
              </div>
            </div>

            {!user ? (
              <div className="px-4 pt-4 space-y-3 border-t border-gray-100">
                <Link to="/login" onClick={toggleMenu}>
                  <button className="w-full py-3 text-gray-700 hover:text-blue-600 font-medium text-lg hover:bg-gray-50 rounded-lg transition-all duration-200">
                    Login
                  </button>
                </Link>
                <Link to="/signup" onClick={toggleMenu}>
                  <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                    Sign Up
                  </button>
                </Link>
              </div>
            ) : (
              <div className="px-4 pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-3 px-4 py-3 bg-gray-50 rounded-lg">
                  <FaUserCircle className="text-2xl text-blue-600" />
                  <span className="font-medium text-gray-700">{user.username}</span>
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
