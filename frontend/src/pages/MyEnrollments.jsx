import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-toastify';
import { BookOpen, GraduationCap, PlayCircle } from 'lucide-react';

const MyEnrollments = () => {
  const { axiosInstance } = useContext(AppContext);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const res = await axiosInstance.get('/api/student/enrollments');
      setEnrollments(res.data);
      setLoading(false);
    } catch (err) {
      toast.error('Failed to load enrollments');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">My Enrolled Courses</h1>
        <p className="text-gray-500 mt-1">Track your progress and resume your lectures</p>
      </div>

      {enrollments.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            return (
              <div key={enrollment.id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm flex flex-col h-full hover:shadow-md transition duration-200">
                <div className="aspect-video w-full bg-gray-100 relative">
                  {course.thumbnailUrl ? (
                    <img 
                      src={course.thumbnailUrl} 
                      alt={course.title} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <BookOpen className="w-12 h-12 stroke-1" />
                    </div>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-grow space-y-4">
                  <div>
                    <h3 className="text-gray-900 font-bold text-lg leading-snug line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">By {course.instructor?.name}</p>
                  </div>

                  <div className="pt-4 mt-auto">
                    <Link 
                      to={`/course-progress/${course.id}`} 
                      className="w-full block text-center py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold shadow-sm transition duration-150"
                    >
                      Resume Learning
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">No enrollments yet</h3>
          <p className="text-gray-500 text-sm mt-1 mb-6">Explore our courses and start learning today!</p>
          <Link 
            to="/courses" 
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition duration-150 shadow-sm"
          >
            Browse Courses
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyEnrollments;
