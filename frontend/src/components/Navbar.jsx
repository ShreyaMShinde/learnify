import React, { useState, useContext, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { LogOut, LayoutDashboard, ChevronDown, User } from 'lucide-react';
import { toast } from 'react-toastify';

import logo from '../assets/logo.jpg';

const Navbar = () => {
  const { user, logout } = useContext(AppContext);
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = () => {
    logout();
    setShowProfileDropdown(false);
    toast.success('Logged out successfully.');
    navigate('/');
  };

  const handleBecomeEducator = () => {
    logout();
    setShowProfileDropdown(false);
    navigate('/educator/signup');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm font-sans">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2.5 font-bold text-slate-900 text-xl tracking-tight">
              <img src={logo} alt="Learnify Logo" className="w-8 h-8 object-contain rounded-md" />
              <span>Learnify</span>
            </Link>
            {user && (
              <div className="hidden md:flex ml-10 space-x-8">
                <Link to="/courses" className="text-slate-600 hover:text-[#0f62fe] text-sm font-semibold transition">
                  Courses
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-6">
            {user ? (
              <div className="flex items-center space-x-5">
                {user.role === 'STUDENT' && (
                  <>
                    <Link to="/my-enrollments" className="text-slate-600 hover:text-[#0f62fe] text-sm font-semibold transition">
                      My Enrollments
                    </Link>
                    <button 
                      onClick={handleBecomeEducator}
                      className="text-slate-600 hover:text-[#0f62fe] text-sm font-semibold transition focus:outline-none"
                    >
                      Become Educator
                    </button>
                  </>
                )}

                {/* Profile Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button 
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="flex items-center space-x-2 text-sm font-semibold text-slate-700 hover:text-slate-900 transition focus:outline-none"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#0f62fe] flex items-center justify-center text-white font-bold uppercase text-sm shadow-sm">
                      {user.name.charAt(0)}
                    </div>
                    <span className="hidden sm:inline-block">{user.name}</span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  {showProfileDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-50">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs text-slate-400">Logged in as</p>
                        <p className="text-sm font-semibold text-slate-700 truncate">{user.role}</p>
                      </div>
                      
                      {user.role === 'EDUCATOR' && (
                        <Link 
                          to="/educator" 
                          onClick={() => setShowProfileDropdown(false)}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-400" />
                          <span>Dashboard</span>
                        </Link>
                      )}

                      <button 
                        onClick={() => { setShowProfileDropdown(false); toast.info('Profile is coming soon!'); }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        <span>My Profile</span>
                      </button>
                      
                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 border-t border-slate-100"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-5 text-sm">
                <Link to="/educator/signup" className="text-slate-600 hover:text-[#0f62fe] font-semibold transition">
                  Become Educator
                </Link>
                <span className="text-slate-300">|</span>
                <Link to="/login" className="text-slate-600 hover:text-[#0f62fe] font-semibold transition">
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className="px-5 py-2.5 bg-[#0f62fe] hover:bg-blue-700 text-white rounded-full font-bold shadow-sm transition"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
