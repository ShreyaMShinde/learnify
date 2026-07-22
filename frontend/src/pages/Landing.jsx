import React, { useEffect, useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import CourseCard from '../components/CourseCard';
import { Search, BookOpen } from 'lucide-react';
import axios from 'axios';

const Landing = () => {
  const { backendUrl, user } = useContext(AppContext);
  const [courses, setCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${backendUrl}/api/courses`)
      .then((res) => {
        setCourses(res.data.slice(0, 4)); // Show first 4
      })
      .catch((err) => console.error(err));
  }, [backendUrl]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?query=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="space-y-24 pb-24 font-sans bg-white text-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/50 via-white to-white py-20 lg:py-28">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-8">
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black text-slate-900 leading-tight tracking-tight">
            Empower your future with the courses designed to <span className="text-[#0f62fe] underline decoration-wavy decoration-2 underline-offset-4">fit your choice.</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed">
            We bring together world-class instructors, interactive content, and a supportive community to help you achieve your personal and professional goals.
          </p>

          <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto flex items-center bg-white p-1.5 rounded-full border border-slate-200 shadow-md focus-within:ring-2 focus-within:ring-blue-100 transition">
            <div className="flex-grow flex items-center px-4">
              <Search className="w-5 h-5 text-slate-400 mr-2.5" />
              <input
                type="text"
                placeholder="Search for courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-sm text-slate-700 bg-transparent border-none outline-none focus:ring-0"
              />
            </div>
            <button 
              type="submit" 
              className="px-7 py-3 bg-[#0f62fe] hover:bg-blue-700 text-white rounded-full text-sm font-bold shadow-sm transition"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Trusted Partners */}
      <section className="max-w-7xl mx-auto px-6 text-center space-y-6">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Trusted by learners from</p>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition duration-300">
          {/* Microsoft */}
          <span className="text-lg md:text-xl font-bold tracking-tight text-slate-800 flex items-center space-x-1.5">
            <span className="text-orange-500">■</span>
            <span>Microsoft</span>
          </span>
          {/* Walmart */}
          <span className="text-lg md:text-xl font-black text-slate-800 tracking-tighter">
            Walmart <span className="text-amber-500">*</span>
          </span>
          {/* Accenture */}
          <span className="text-lg md:text-xl font-semibold italic text-slate-800 tracking-tight">
            accenture
          </span>
          {/* Adobe */}
          <span className="text-lg md:text-xl font-bold tracking-wider text-slate-800 flex items-center">
            ▲ Adobe
          </span>
          {/* PayPal */}
          <span className="text-lg md:text-xl font-extrabold text-blue-900 tracking-tight flex items-center italic">
            Pay<span className="text-blue-500">Pal</span>
          </span>
        </div>
      </section>

      {/* Learn from the Best */}
      <section className="max-w-7xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Learn from the best</h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto leading-relaxed">
            Discover our top-rated courses across various categories. From coding and design to business and wellness, our courses are crafted to deliver results.
          </p>
        </div>

        {courses.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No courses published yet.</p>
          </div>
        )}

        <div className="flex justify-center pt-4">
          <Link 
            to="/courses" 
            className="px-6 py-2.5 border border-slate-300 hover:border-slate-400 text-slate-600 rounded-xl text-sm font-bold shadow-sm transition"
          >
            Show all courses
          </Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Testimonials</h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Hear from our learners as they share their journeys of transformation, success, and how our platform has made a difference in their lives.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Donald Jackman */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col space-y-4 hover:shadow-md transition">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">DJ</div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Donald Jackman</h4>
                <p className="text-xs text-slate-400">SDE-2 @ Amazon</p>
              </div>
            </div>
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-4.5 h-4.5 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p className="text-sm leading-relaxed text-slate-500 flex-grow">
              "I've been using Learnify for nearly two years, primarily for upgrading my tech skills, and it has been incredibly user-friendly, making my learning journey much easier."
            </p>
            <a href="#" className="text-xs font-bold text-[#0f62fe] hover:underline">Read more</a>
          </div>

          {/* Richard Nelson */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col space-y-4 hover:shadow-md transition">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">RN</div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Richard Nelson</h4>
                <p className="text-xs text-slate-400">SDE-3 @ Samsung</p>
              </div>
            </div>
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-4.5 h-4.5 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p className="text-sm leading-relaxed text-slate-500 flex-grow">
              "I've been using Learnify for nearly two years, primarily for upgrading my tech skills, and it has been incredibly user-friendly, making my learning journey much easier."
            </p>
            <a href="#" className="text-xs font-bold text-[#0f62fe] hover:underline">Read more</a>
          </div>

          {/* James Washington */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col space-y-4 hover:shadow-md transition">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">JW</div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">James Washington</h4>
                <p className="text-xs text-slate-400">SDE-2 @ Google</p>
              </div>
            </div>
            <div className="flex text-amber-500">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-4.5 h-4.5 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p className="text-sm leading-relaxed text-slate-500 flex-grow">
              "I've been using Learnify for nearly two years, primarily for upgrading my tech skills, and it has been incredibly user-friendly, making my learning journey much easier."
            </p>
            <a href="#" className="text-xs font-bold text-[#0f62fe] hover:underline">Read more</a>
          </div>
        </div>
      </section>

      {/* Learn anything, anytime, anywhere CTA */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="bg-[#f0f4ff] rounded-3xl p-8 sm:p-12 lg:p-16 flex flex-col items-center text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">Learn anything, anytime, anywhere</h2>
          <p className="text-slate-500 text-sm max-w-xl leading-relaxed">
            Incididunt sint fugiat pariatur cupidatat consectetur sit cillum anim id veniam aliqua proident excepteur commodo do ea.
          </p>
          <div className="flex flex-row space-x-4 pt-2">
            {!user ? (
              <Link 
                to="/login?tab=register" 
                className="px-6 py-3 bg-[#0f62fe] hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm transition"
              >
                Get started
              </Link>
            ) : (
              <Link 
                to="/courses" 
                className="px-6 py-3 bg-[#0f62fe] hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm transition"
              >
                Explore Courses
              </Link>
            )}
            <Link 
              to="/courses" 
              className="px-6 py-3 text-slate-700 hover:text-slate-900 text-sm font-bold transition flex items-center space-x-1"
            >
              <span>Learn more</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
