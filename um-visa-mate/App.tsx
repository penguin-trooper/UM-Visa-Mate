import React, { useState, useEffect } from 'react';
import LoginScreen from './components/LoginScreen';
import StudentDashboard from './components/StudentDashboard';
import FacultyDashboard from './components/FacultyDashboard';
import OfficerDashboard from './components/OfficerDashboard';
import { UserRole } from './types';
import { FirebaseRepo } from './services/mockFirebase';

const App: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<UserRole>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check system preference on mount
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogin = (role: UserRole) => {
    setCurrentRole(role);
  };

  const handleLogout = async () => {
    await FirebaseRepo.signOut();
    setCurrentRole(null);
  };

  if (currentRole === 'STUDENT') {
    return <StudentDashboard onLogout={handleLogout} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />;
  }

  if (currentRole === 'FACULTY') {
    return <FacultyDashboard onLogout={handleLogout} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />;
  }

  if (currentRole === 'OFFICER') {
    return <OfficerDashboard onLogout={handleLogout} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />;
  }

  // Default to login
  return <LoginScreen onLoginSuccess={handleLogin} isDarkMode={isDarkMode} toggleTheme={toggleTheme} />;
};

export default App;