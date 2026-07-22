import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Landing from './pages/Landing';
import Catalog from './pages/Catalog';
import CourseDetail from './pages/CourseDetail';
import CoursePlayer from './pages/CoursePlayer';
import MyEnrollments from './pages/MyEnrollments';
import StudentLogin from './pages/StudentLogin';
import StudentSignup from './pages/StudentSignup';
import EducatorLogin from './pages/EducatorLogin';
import EducatorSignup from './pages/EducatorSignup';
import EducatorDashboard from './pages/EducatorDashboard';

function AppContent() {
  const location = useLocation();
  const isEducator = location.pathname.startsWith('/educator');

  return (
    <div className="flex flex-col min-h-screen">
      {!isEducator && <Navbar />}
      <div className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<StudentLogin />} />
          <Route path="/signup" element={<StudentSignup />} />
          <Route path="/educator/login" element={<EducatorLogin />} />
          <Route path="/educator/signup" element={<EducatorSignup />} />

          {/* Student Protected Routes */}
          <Route 
            path="/courses" 
            element={
              <ProtectedRoute allowedRole="STUDENT">
                <Catalog />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/courses/:id" 
            element={
              <ProtectedRoute allowedRole="STUDENT">
                <CourseDetail />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/course-progress/:id" 
            element={
              <ProtectedRoute allowedRole="STUDENT">
                <CoursePlayer />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-enrollments" 
            element={
              <ProtectedRoute allowedRole="STUDENT">
                <MyEnrollments />
              </ProtectedRoute>
            } 
          />

          {/* Educator Protected Routes */}
          <Route 
            path="/educator" 
            element={
              <ProtectedRoute allowedRole="EDUCATOR">
                <EducatorDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
      {!isEducator && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
        <ToastContainer position="bottom-right" autoClose={3000} />
      </Router>
    </AppProvider>
  );
}

export default App;
