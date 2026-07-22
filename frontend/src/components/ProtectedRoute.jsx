import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

export const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, token, loading } = useContext(AppContext);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#0f62fe]"></div>
      </div>
    );
  }

  // If not authenticated, redirect to appropriate login page
  if (!token || !user) {
    if (allowedRole === 'EDUCATOR') {
      return <Navigate to="/educator/login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  // If authenticated but role doesn't match
  if (allowedRole && user.role !== allowedRole) {
    if (user.role === 'EDUCATOR') {
      // Educators go to their dashboard
      return <Navigate to="/educator" replace />;
    }
    // Students go to course listings
    return <Navigate to="/courses" replace />;
  }

  return children;
};

export default ProtectedRoute;
