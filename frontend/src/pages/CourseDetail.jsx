import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-toastify';
import { PlayCircle, Clock, BookOpen, ChevronDown, ChevronUp, Lock, CheckCircle, Flame } from 'lucide-react';

const CourseDetail = () => {
  const { id } = useParams();
  const { user, axiosInstance } = useContext(AppContext);
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expandedChapters, setExpandedChapters] = useState({});

  useEffect(() => {
    fetchCourseDetails();
  }, [id, user]);

  const fetchCourseDetails = async () => {
    try {
      const res = await axiosInstance.get(`/api/courses/${id}`);
      setCourse(res.data);
      
      // Default expand the first chapter
      if (res.data.chapters && res.data.chapters.length > 0) {
        setExpandedChapters({ [res.data.chapters[0].id]: true });
      }

      // If user is logged in, check enrollment status
      if (user && user.role === 'STUDENT') {
        const enrollmentsRes = await axiosInstance.get('/api/student/enrollments');
        const isEnrolled = enrollmentsRes.data.some(e => e.course.id === parseInt(id));
        setEnrolled(isEnrolled);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load course details');
      setLoading(false);
    }
  };

  const toggleChapter = (chapterId) => {
    setExpandedChapters(prev => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (user.role === 'EDUCATOR') {
      toast.warn('Educators cannot enroll in courses');
      return;
    }

    try {
      await axiosInstance.post(`/api/student/courses/${id}/enroll`);
      toast.success('Successfully enrolled in the course!');
      setEnrolled(true);
      navigate(`/course-progress/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to enroll');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0f62fe]"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-bold">
        Course not found.
      </div>
    );
  }

  const discountPrice = course.price * (1 - course.discountPercent / 100);
  const totalLectures = course.chapters?.reduce((sum, ch) => sum + (ch.lectures?.length || 0), 0) || 0;
  
  // Calculate total duration in hours and mins
  const totalSeconds = course.chapters?.reduce((sum, ch) => {
    return sum + (ch.lectures?.reduce((lSum, l) => lSum + l.durationSeconds, 0) || 0);
  }, 0) || 0;
  const totalHours = Math.max(1, Math.round(totalSeconds / 3600));

  // Determine dynamic mockup stats based on course ID
  const rating = ((course.id * 7) % 5) * 0.1 + 4.4;
  const ratingCount = (course.id * 29) % 200 + 45;
  const studentCount = (course.id * 43) % 500 + 12;

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 font-sans bg-[#fbfcfd] text-slate-800">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Column: Course Details */}
        <div className="lg:col-span-8 space-y-10">
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              {course.title}
            </h1>
            <p className="text-base text-slate-500 leading-relaxed font-medium">
              {/* Extract description header or print description body */}
              {course.description.split('\n\n')[0] || 'Learn advanced concepts and real-world tools.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-400 pt-1">
              <span className="text-amber-600 flex items-center">
                <span className="mr-1">{rating.toFixed(1)}</span>
                <span className="text-amber-500">★★★★★</span>
              </span>
              <span>({ratingCount} ratings)</span>
              <span className="text-slate-300">|</span>
              <span>{studentCount} students</span>
            </div>

            <p className="text-xs font-bold text-slate-500">
              Course by <span className="text-[#0f62fe] underline hover:text-blue-700 cursor-pointer">{course.instructor?.name || 'Richard James'}</span>
            </p>
          </div>

          {/* Course Structure Accordion */}
          <div className="space-y-4 pt-6 border-t border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Course Structure</h2>
              <p className="text-xs text-slate-400 mt-1 font-medium">
                {course.chapters?.length || 0} sections &bull; {totalLectures} lectures &bull; {totalHours}h total duration
              </p>
            </div>

            <div className="space-y-3">
              {course.chapters?.map((chapter) => {
                const isExpanded = expandedChapters[chapter.id];
                const chapterSeconds = chapter.lectures?.reduce((sum, l) => sum + l.durationSeconds, 0) || 0;
                const chapterMins = Math.round(chapterSeconds / 60);

                return (
                  <div key={chapter.id} className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    <button 
                      onClick={() => toggleChapter(chapter.id)}
                      className="w-full flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50 transition focus:outline-none"
                    >
                      <span className="font-bold text-slate-800 text-sm text-left">{chapter.title}</span>
                      <div className="flex items-center space-x-3 text-xs font-semibold text-slate-400">
                        <span>{chapter.lectures?.length || 0} lectures &bull; {chapterMins} m</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-slate-150 divide-y divide-slate-100 bg-white">
                        {chapter.lectures?.map((lecture) => (
                          <div key={lecture.id} className="flex items-center justify-between p-4 hover:bg-slate-50/50 transition">
                            <div className="flex items-center space-x-3">
                              <PlayCircle className="w-4 h-4 text-slate-400 group-hover:text-[#0f62fe]" />
                              <span className="text-xs font-semibold text-slate-700">{lecture.title}</span>
                            </div>
                            <div className="flex items-center text-[11px] font-bold text-slate-400">
                              <span className="mr-3">{Math.round(lecture.durationSeconds / 60)} mins</span>
                              {!enrolled ? <Lock className="w-3.5 h-3.5 text-slate-300" /> : <CheckCircle className="w-3.5 h-3.5 text-green-500" />}
                            </div>
                          </div>
                        ))}
                        {(!chapter.lectures || chapter.lectures.length === 0) && (
                          <p className="text-xs text-slate-400 p-4">No lectures added to this chapter yet.</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {(!course.chapters || course.chapters.length === 0) && (
                <p className="text-slate-400 text-sm py-4">No curriculum has been outlined for this course.</p>
              )}
            </div>
          </div>

          {/* Description Block */}
          <div className="space-y-4 pt-6 border-t border-slate-200">
            <h2 className="text-xl font-bold text-slate-900">Course Description</h2>
            <div className="text-slate-500 text-xs leading-relaxed space-y-4 font-medium">
              {course.description.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Floating Purchase Card */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm h-fit space-y-6 lg:sticky lg:top-24">
            
            {/* Thumbnail */}
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-100 shadow-inner">
              {course.thumbnailUrl ? (
                <img 
                  src={course.thumbnailUrl} 
                  alt={course.title} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-50">
                  <BookOpen className="w-12 h-12 stroke-1" />
                </div>
              )}
            </div>

            {/* Time Warning */}
            <div className="flex items-center space-x-2 text-xs font-bold text-red-500 bg-red-50/50 p-2.5 rounded-xl border border-red-100">
              <Flame className="w-4 h-4 text-red-500 fill-current" />
              <span>5 days left at this price!</span>
            </div>

            {/* Pricing details */}
            <div className="space-y-2">
              <div className="flex items-baseline space-x-3">
                <span className="text-3xl font-black text-slate-900">${discountPrice.toFixed(2)}</span>
                {course.discountPercent > 0 && (
                  <>
                    <span className="text-base text-slate-400 line-through">${course.price.toFixed(2)}</span>
                    <span className="text-xs text-red-500 font-bold bg-red-50 px-2 py-0.5 rounded-md border border-red-100">
                      {course.discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Stats highlights */}
              <div className="flex items-center space-x-3 text-xs font-bold text-slate-400 pt-2">
                <span>{rating.toFixed(1)} ★</span>
                <span>&bull;</span>
                <span>{totalHours} hours</span>
                <span>&bull;</span>
                <span>{totalLectures} lessons</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3 pt-2">
              {enrolled ? (
                <Link 
                  to={`/course-progress/${course.id}`}
                  className="w-full block text-center py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold shadow-sm transition"
                >
                  Go to Course Player
                </Link>
              ) : (
                <button 
                  onClick={handleEnroll}
                  className="w-full py-3 bg-[#0f62fe] hover:bg-blue-700 text-white rounded-2xl font-bold shadow-sm transition"
                >
                  Enroll Now
                </button>
              )}
            </div>

            {/* Bullet Points */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h4 className="text-xs font-bold text-slate-700">What's in the course?</h4>
              <ul className="space-y-2 text-xs font-semibold text-slate-500">
                <li className="flex items-start space-x-2">
                  <span className="text-slate-400">&bull;</span>
                  <span>Lifetime access with free updates.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-slate-400">&bull;</span>
                  <span>Step-by-step, hands-on project guidance.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-slate-400">&bull;</span>
                  <span>Downloadable resources and source code.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-slate-400">&bull;</span>
                  <span>Quizzes to test your knowledge.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-slate-400">&bull;</span>
                  <span>Certificate of completion.</span>
                </li>
              </ul>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default CourseDetail;
