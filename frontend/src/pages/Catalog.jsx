import React, { useEffect, useState, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import CourseCard from '../components/CourseCard';
import { Search, BookOpen } from 'lucide-react';
import axios from 'axios';

const Catalog = () => {
  const { backendUrl } = useContext(AppContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('query') || '');
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(8);

  useEffect(() => {
    fetchCourses();
  }, [searchParams, backendUrl]);

  const fetchCourses = () => {
    setLoading(true);
    const query = searchParams.get('query') || '';
    axios.get(`${backendUrl}/api/courses`, { params: { query } })
      .then((res) => {
        // Only show live/published courses
        setCourses(res.data.filter(c => c.isPublished));
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ query: searchQuery });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10 space-y-8 font-sans bg-white min-h-[60vh] text-slate-800">
      {/* Title & Breadcrumbs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Course List</h1>
          <p className="text-xs text-slate-400 mt-1.5 font-medium">
            <Link to="/" className="hover:text-[#0f62fe] transition">Home</Link>
            <span className="mx-1.5 text-slate-300">/</span>
            <span className="text-slate-500">Course List</span>
          </p>

          {searchParams.get('query') && (
            <div className="flex items-center space-x-2 mt-3.5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Filters:</span>
              <div className="flex items-center space-x-1.5 px-3 py-1 bg-blue-50 text-[#0f62fe] rounded-full text-xs font-bold border border-blue-100 shadow-sm">
                <span>{searchParams.get('query')}</span>
                <button 
                  onClick={() => {
                    setSearchParams({});
                    setSearchQuery('');
                  }}
                  className="hover:text-red-500 font-extrabold text-sm ml-1 focus:outline-none transition leading-none"
                >
                  &times;
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="w-full md:max-w-md flex items-center bg-white p-1 rounded-full border border-slate-250 shadow-sm focus-within:ring-2 focus-within:ring-blue-100 transition">
          <div className="flex-grow flex items-center px-3.5">
            <Search className="w-4.5 h-4.5 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search for courses"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm text-slate-700 bg-transparent border-none outline-none focus:ring-0 py-1.5"
            />
          </div>
          <button 
            type="submit" 
            className="px-5 py-2 bg-[#0f62fe] hover:bg-blue-700 text-white rounded-full text-xs font-bold shadow-sm transition"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <div className="text-center py-24">
          <div className="animate-spin rounded-full h-9 w-9 border-t-2 border-b-2 border-[#0f62fe] mx-auto"></div>
        </div>
      ) : courses.length > 0 ? (
        <div className="space-y-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.slice(0, visibleCount).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          {visibleCount < courses.length && (
            <div className="flex justify-center pt-4">
              <button 
                onClick={() => setVisibleCount(prev => prev + 4)}
                className="px-6 py-2.5 border border-slate-250 hover:border-slate-350 text-slate-500 hover:text-slate-800 rounded-xl text-sm font-bold transition shadow-sm"
              >
                Load more
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-50 rounded-2xl border border-slate-200">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">No courses listed</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">Try search query or visit back later for new updates from our educators.</p>
        </div>
      )}
    </div>
  );
};

export default Catalog;
