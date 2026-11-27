import { Activity, User, LogOut, Menu, X, Shield, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { useState } from 'react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile | null) => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  currentUser,
  setCurrentUser,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navigationItems = [
    { id: 'home', label: 'Home / ہوم' },
    { id: 'services', label: 'Services / خدمات' },
    { id: 'doctors', label: 'Doctors / ڈاکٹرز' },
    { id: 'booking', label: 'Book / بکنگ' },
    { id: 'ai-triage', label: 'AI Triage / اے آئی جانچ' },
    { id: 'diet-planner', label: 'Diet / ڈائٹ پلان' },
    { id: 'portal', label: 'Portal / پورٹل' },
    { id: 'contact', label: 'Contact / رابطہ' },
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setProfileDropdownOpen(false);
    setActiveTab('home');
  };

  return (
    <header className="sticky top-0 z-50 w-full glass shadow-xs border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <div 
          className="flex items-center space-x-3 cursor-pointer group"
          onClick={() => handleNavClick('home')}
          id="header-logo"
        >
          <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-200 group-hover:scale-105 transition-transform duration-300">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="font-sans font-bold text-xl tracking-tight text-gray-900 group-hover:text-blue-600 transition-colors">
              Khan MediCare
            </span>
            <span className="block text-[10px] font-mono tracking-widest text-emerald-600 uppercase font-semibold">
              ⭐ 5.0 Clinic
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`relative px-4 py-2 rounded-lg font-sans text-sm font-medium transition-all duration-300 ${
                activeTab === item.id
                  ? 'text-blue-600 font-semibold'
                  : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
              }`}
              id={`nav-${item.id}`}
            >
              {item.label}
              {activeTab === item.id && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute bottom-0 left-3 right-3 h-[2px] bg-blue-600 rounded-full"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* User Actions & Quick Switch */}
        <div className="hidden md:flex items-center space-x-4">
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                id="btn-profile-menu"
              >
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-gray-800 leading-tight">{currentUser.name}</p>
                  <p className="text-[10px] text-gray-500 capitalize">{currentUser.role === 'patient' ? 'Patient / مریض' : currentUser.role === 'doctor' ? 'Doctor / ڈاکٹر' : 'Admin / ایڈمن'}</p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              <AnimatePresence>
                {profileDropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setProfileDropdownOpen(false)} 
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-20"
                    >
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          setActiveTab('portal');
                        }}
                        className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <User className="w-4 h-4 text-gray-400" />
                        <span>Portal Home / پورٹل</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100 mt-1.5"
                      >
                        <LogOut className="w-4 h-4 text-red-400" />
                        <span>Log Out / لاگ آؤٹ</span>
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={() => handleNavClick('portal')}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-sans text-sm font-semibold shadow-md shadow-blue-100 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all cursor-pointer"
              id="btn-header-login"
            >
              Portal Login / لاگ ان
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center space-x-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-lg text-gray-600 hover:text-blue-600 hover:bg-gray-100 transition-all"
            id="btn-mobile-menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1.5">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center w-full px-4 py-3 rounded-xl font-sans text-base font-medium transition-all ${
                    activeTab === item.id
                      ? 'bg-blue-50 text-blue-600 font-semibold border-l-4 border-blue-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              
              <div className="pt-4 border-t border-gray-100 mt-4 flex flex-col space-y-3 px-4">
                {currentUser ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        {currentUser.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{currentUser.name}</p>
                        <p className="text-xs text-gray-500 capitalize">{currentUser.role}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm text-red-600 bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handleNavClick('portal')}
                    className="w-full text-center py-3 rounded-xl bg-blue-600 text-white font-sans font-semibold"
                  >
                    Portal Login
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
