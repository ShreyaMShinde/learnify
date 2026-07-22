import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';
import { Mail, Lock, User, UserCheck } from 'lucide-react';

const EducatorSignup = () => {
  const { register: registerAuth, user } = useContext(AppContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const passwordVal = watch('password');

  useEffect(() => {
    if (user) {
      if (user.role === 'EDUCATOR') {
        navigate('/educator');
      } else if (user.role === 'STUDENT') {
        navigate('/courses');
      }
    }
  }, [user, navigate]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerAuth(data.name, data.email, data.password, 'EDUCATOR');
      toast.success('Educator account created successfully. Please login.');
      navigate('/educator/login');
    } catch (err) {
      const serverMsg = err.response?.data?.message || err.response?.data || err.message;
      toast.error(serverMsg || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#fbfcfd] flex flex-col justify-center py-16 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-full bg-[#0f62fe] flex items-center justify-center text-white font-extrabold text-2xl shadow-md">
            e
          </div>
        </div>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">
          Create Educator Account
        </h2>
        <p className="text-sm text-slate-400 font-semibold">
          Share your expertise and teach a global audience
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 border border-slate-200 rounded-3xl shadow-sm space-y-6">
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  {...register('name', { required: 'Name is required' })}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-250 rounded-xl text-sm focus:ring-[#0f62fe] focus:border-[#0f62fe] focus:outline-none"
                  placeholder="Richard James"
                />
              </div>
              {errors.name && <p className="text-xs text-red-500 font-semibold">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address"
                    }
                  })}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-250 rounded-xl text-sm focus:ring-[#0f62fe] focus:border-[#0f62fe] focus:outline-none"
                  placeholder="educator@email.com"
                />
              </div>
              {errors.email && <p className="text-xs text-red-500 font-semibold">{errors.email.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' }
                  })}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-250 rounded-xl text-sm focus:ring-[#0f62fe] focus:border-[#0f62fe] focus:outline-none"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="text-xs text-red-500 font-semibold">{errors.password.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  required
                  {...register('confirmPassword', { 
                    required: 'Confirm Password is required',
                    validate: (value) => value === passwordVal || 'Passwords do not match'
                  })}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-250 rounded-xl text-sm focus:ring-[#0f62fe] focus:border-[#0f62fe] focus:outline-none"
                  placeholder="Confirm password"
                />
              </div>
              {errors.confirmPassword && <p className="text-xs text-red-500 font-semibold">{errors.confirmPassword.message}</p>}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#0f62fe] hover:bg-blue-700 text-white rounded-xl font-bold shadow-sm transition disabled:opacity-50 flex items-center justify-center space-x-2 text-sm uppercase tracking-wider"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                    <span>Creating Educator Account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </div>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-400">
              Already have an educator account?{' '}
              <Link to="/educator/login" className="text-[#0f62fe] hover:underline font-bold">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EducatorSignup;
