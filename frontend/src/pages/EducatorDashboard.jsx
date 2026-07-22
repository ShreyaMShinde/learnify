import logo from '../assets/logo.jpg';
import React, { useEffect, useState, useContext, useRef } from 'react';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-toastify';
import { 
  LayoutDashboard, BookOpen, PlusCircle, Users, DollarSign, 
  ArrowRight, Trash2, Video, Plus, Book, LogOut, User, 
  ChevronDown, Upload, Globe, Lock, ShieldAlert
} from 'lucide-react';

const EducatorDashboard = () => {
  const { axiosInstance, user, logout } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [myCourses, setMyCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  // Form states for creating a course
  const [courseForm, setCourseForm] = useState({
    title: '',
    headings: '',
    description: '',
    price: '',
    discountPercent: '0',
    thumbnailUrl: '',
    isPublished: true
  });
  const [createdCourse, setCreatedCourse] = useState(null);

  // Form states for adding chapter / lecture
  const [chapterTitle, setChapterTitle] = useState('');
  const [lectureForm, setLectureForm] = useState({
    title: '',
    videoUrl: '',
    durationSeconds: '600'
  });
  const [selectedChapterId, setSelectedChapterId] = useState('');

  useEffect(() => {
    fetchDashboardData();

    // Close profile dropdown on outside click
    const handleOutsideClick = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const statsRes = await axiosInstance.get('/api/educator/dashboard/stats');
      setStats(statsRes.data);

      const coursesRes = await axiosInstance.get('/api/educator/courses');
      setMyCourses(coursesRes.data);

      const studentsRes = await axiosInstance.get('/api/educator/students');
      setStudents(studentsRes.data);

      setLoading(false);
    } catch (err) {
      toast.error('Failed to load dashboard data');
      setLoading(false);
    }
  };

  const handleCourseFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axiosInstance.post('/api/educator/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setCourseForm(prev => ({ ...prev, thumbnailUrl: res.data }));
      toast.success('Thumbnail uploaded successfully!');
    } catch (err) {
      toast.error('Thumbnail upload failed');
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!courseForm.title || !courseForm.price) {
      toast.error('Please enter course title and price');
      return;
    }

    try {
      // If there's a heading, we can prepend it to the description
      const fullDescription = courseForm.headings 
        ? `${courseForm.headings}\n\n${courseForm.description}` 
        : courseForm.description;

      const res = await axiosInstance.post('/api/educator/courses', {
        title: courseForm.title,
        description: fullDescription,
        price: parseFloat(courseForm.price),
        discountPercent: parseInt(courseForm.discountPercent),
        thumbnailUrl: courseForm.thumbnailUrl,
        isPublished: courseForm.isPublished
      });
      toast.success('Course details saved! Please add chapters and lectures.');
      setCreatedCourse(res.data);
      setMyCourses(prev => [...prev, res.data]);
    } catch (err) {
      toast.error('Failed to create course');
    }
  };

  const handleAddChapter = async (e) => {
    e.preventDefault();
    if (!chapterTitle.trim()) return;

    try {
      const res = await axiosInstance.post(`/api/educator/courses/${createdCourse.id}/chapters`, {
        title: chapterTitle,
        orderIndex: createdCourse.chapters?.length || 0
      });
      toast.success('Chapter added!');
      setCreatedCourse(prev => ({
        ...prev,
        chapters: [...(prev.chapters || []), { ...res.data, lectures: [] }]
      }));
      setChapterTitle('');
    } catch (err) {
      toast.error('Failed to add chapter');
    }
  };

  const handleAddLecture = async (e) => {
    e.preventDefault();
    if (!selectedChapterId || !lectureForm.title) {
      toast.error('Please fill out lecture details');
      return;
    }

    try {
      const activeChapter = createdCourse.chapters.find(c => c.id === parseInt(selectedChapterId));
      const res = await axiosInstance.post(`/api/educator/chapters/${selectedChapterId}/lectures`, {
        ...lectureForm,
        durationSeconds: parseInt(lectureForm.durationSeconds),
        orderIndex: activeChapter.lectures?.length || 0
      });
      toast.success('Lecture added!');
      
      setCreatedCourse(prev => {
        const updatedChapters = prev.chapters.map(c => {
          if (c.id === parseInt(selectedChapterId)) {
            return { ...c, lectures: [...(c.lectures || []), res.data] };
          }
          return c;
        });
        return { ...prev, chapters: updatedChapters };
      });

      setLectureForm({ title: '', videoUrl: '', durationSeconds: '600' });
    } catch (err) {
      toast.error('Failed to add lecture');
    }
  };

  const togglePublishStatus = async (course) => {
    try {
      const updatedCourse = { ...course, isPublished: !course.isPublished };
      await axiosInstance.put(`/api/educator/courses/${course.id}`, updatedCourse);
      setMyCourses(prev => prev.map(c => c.id === course.id ? updatedCourse : c));
      toast.success(`Course is now ${updatedCourse.isPublished ? 'Live' : 'Private'}`);
    } catch (err) {
      toast.error('Failed to update course status');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await axiosInstance.delete(`/api/educator/courses/${courseId}`);
      toast.success('Course deleted');
      setMyCourses(prev => prev.filter(c => c.id !== courseId));
    } catch (err) {
      toast.error('Failed to delete course');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50  flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#0f62fe]"></div>
          <span className="text-sm font-semibold text-slate-500">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50  flex flex-col font-sans text-slate-800 ">
      {/* Premium Header */}
      <header className="bg-white  border-b border-slate-200  sticky top-0 z-40 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {/* Custom logo representing Learnify */}
          <img src={logo} alt="Learnify Logo" className="w-9 h-9 object-contain rounded-md shadow-sm" />
          <span className="text-xl font-bold tracking-tight text-slate-900 ">Learnify</span>
        </div>

        {/* User profile with dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center space-x-2 text-sm font-medium text-slate-700  hover:text-slate-900  transition focus:outline-none"
          >
            <span className="hidden sm:inline-block">HIFI {user?.name || 'Richard'}</span>
            <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200  flex items-center justify-center text-slate-700  font-bold uppercase overflow-hidden">
              {user?.name ? user.name.charAt(0) : 'R'}
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white  border border-slate-200  rounded-xl shadow-lg py-1 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs text-slate-400">Signed in as</p>
                <p className="text-sm font-semibold text-slate-700  truncate">{user?.email || 'richard@learnify.com'}</p>
              </div>
              <button 
                onClick={() => { setShowProfileMenu(false); toast.info('Profile page coming soon!'); }}
                className="w-full text-left px-4 py-2 text-sm text-slate-700  hover:bg-slate-50  flex items-center space-x-2"
              >
                <User className="w-4 h-4 text-slate-400" />
                <span>My Profile</span>
              </button>
              <button 
                onClick={() => { setShowProfileMenu(false); logout(); }}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 border-t border-slate-100"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Workspace Inner Area */}
      <div className="flex-grow flex flex-col md:flex-row">
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-white  border-r border-slate-200  flex flex-col">
          <nav className="p-4 space-y-1 flex-grow">
            <button 
              onClick={() => setActiveTab('stats')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all relative ${
                activeTab === 'stats' 
                  ? 'bg-blue-50  text-blue-600 ' 
                  : 'text-slate-600  hover:bg-slate-50  hover:text-slate-900 '
              }`}
            >
              {activeTab === 'stats' && <div className="absolute right-0 top-0 bottom-0 w-[3px] bg-[#0f62fe]"></div>}
              <LayoutDashboard className={`w-5 h-5 ${activeTab === 'stats' ? 'text-blue-600 ' : 'text-slate-400'}`} />
              <span>Dashboard</span>
            </button>

            <button 
              onClick={() => {
                setActiveTab('add-course');
                setCreatedCourse(null);
                setCourseForm({ title: '', headings: '', description: '', price: '', discountPercent: '0', thumbnailUrl: '', isPublished: true });
              }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all relative ${
                activeTab === 'add-course' 
                  ? 'bg-blue-50  text-blue-600 ' 
                  : 'text-slate-600  hover:bg-slate-50  hover:text-slate-900 '
              }`}
            >
              {activeTab === 'add-course' && <div className="absolute right-0 top-0 bottom-0 w-[3px] bg-[#0f62fe]"></div>}
              <PlusCircle className={`w-5 h-5 ${activeTab === 'add-course' ? 'text-blue-600 ' : 'text-slate-400'}`} />
              <span>Add Course</span>
            </button>

            <button 
              onClick={() => setActiveTab('courses')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all relative ${
                activeTab === 'courses' 
                  ? 'bg-blue-50  text-blue-600 ' 
                  : 'text-slate-600  hover:bg-slate-50  hover:text-slate-900 '
              }`}
            >
              {activeTab === 'courses' && <div className="absolute right-0 top-0 bottom-0 w-[3px] bg-[#0f62fe]"></div>}
              <BookOpen className={`w-5 h-5 ${activeTab === 'courses' ? 'text-blue-600 ' : 'text-slate-400'}`} />
              <span>My Courses</span>
            </button>

            <button 
              onClick={() => setActiveTab('students')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all relative ${
                activeTab === 'students' 
                  ? 'bg-blue-50  text-blue-600 ' 
                  : 'text-slate-600  hover:bg-slate-50  hover:text-slate-900 '
              }`}
            >
              {activeTab === 'students' && <div className="absolute right-0 top-0 bottom-0 w-[3px] bg-[#0f62fe]"></div>}
              <Users className={`w-5 h-5 ${activeTab === 'students' ? 'text-blue-600 ' : 'text-slate-400'}`} />
              <span>Student Enrolled</span>
            </button>
          </nav>
        </aside>

        {/* Content Panel */}
        <main className="flex-grow p-6 md:p-8 max-w-7xl">
          {/* TAB 1: DASHBOARD STATS */}
          {activeTab === 'stats' && stats && (
            <div className="space-y-8 animate-fadeIn">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Total Enrolments */}
                <div className="bg-white  border-2 border-blue-500 rounded-xl p-6 flex items-center space-x-5 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-blue-50  flex items-center justify-center text-blue-600 ">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-3xl font-extrabold text-slate-900 ">{stats.totalStudentsEnrolled}</p>
                    <p className="text-sm font-medium text-slate-500">Total Enrolments</p>
                  </div>
                </div>

                {/* Total Courses */}
                <div className="bg-white  border-2 border-blue-500 rounded-xl p-6 flex items-center space-x-5 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-3xl font-extrabold text-slate-900 ">{stats.totalCourses}</p>
                    <p className="text-sm font-medium text-slate-500">Total Courses</p>
                  </div>
                </div>

                {/* Total Earnings */}
                <div className="bg-white  border-2 border-blue-500 rounded-xl p-6 flex items-center space-x-5 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-3xl font-extrabold text-slate-900 ">${stats.totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    <p className="text-sm font-medium text-slate-500">Total Earnings</p>
                  </div>
                </div>
              </div>

              {/* Latest Enrolments Table */}
              <div className="bg-white  border border-slate-200  rounded-xl overflow-hidden shadow-sm">
                <div className="px-6 py-5 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800  text-base">Latest Enrolments</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-150">
                    <thead className="bg-slate-50 ">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">#</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Student name</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Course Title</th>
                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white  divide-y divide-slate-100  text-sm">
                      {students.slice(0, 5).map((e, index) => (
                        <tr key={e.id} className="hover:bg-slate-50  transition">
                          <td className="px-6 py-4 whitespace-nowrap text-slate-400 font-medium">{index + 1}</td>
                          <td className="px-6 py-4 whitespace-nowrap flex items-center space-x-3">
                            <div className="w-7 h-7 rounded-full bg-slate-150 flex items-center justify-center text-slate-600  font-bold uppercase text-xs">
                              {e.student.name.charAt(0)}
                            </div>
                            <span className="font-semibold text-slate-800 ">{e.student.name}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-600 ">{e.course.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-400 font-medium">
                            {new Date(e.enrolledAt).toLocaleDateString('en-GB', {
                              day: '2-digit', month: 'short', year: 'numeric'
                            })}
                          </td>
                        </tr>
                      ))}
                      {students.length === 0 && (
                        <tr>
                          <td colSpan="4" className="px-6 py-10 text-center text-slate-400 font-medium">
                            No enrolments recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ADD COURSE */}
          {activeTab === 'add-course' && (
            <div className="space-y-6 animate-fadeIn max-w-3xl">
              {!createdCourse ? (
                <form onSubmit={handleCreateCourse} className="bg-white  border border-slate-200  rounded-xl p-6 md:p-8 space-y-6 shadow-sm">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 ">Course Title</label>
                    <input 
                      type="text" 
                      required
                      value={courseForm.title}
                      onChange={(e) => setCourseForm(prev => ({ ...prev, title: e.target.value }))}
                      className="mt-1.5 block w-full px-4 py-3 border border-slate-250 rounded-xl shadow-sm text-sm focus:ring-[#0f62fe] focus:border-[#0f62fe] focus:outline-none" 
                      placeholder="Type here"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 ">Course Headings</label>
                    <input 
                      type="text" 
                      value={courseForm.headings}
                      onChange={(e) => setCourseForm(prev => ({ ...prev, headings: e.target.value }))}
                      className="mt-1.5 block w-full px-4 py-3 border border-slate-250 rounded-xl shadow-sm text-sm focus:ring-[#0f62fe] focus:border-[#0f62fe] focus:outline-none" 
                      placeholder="Type here"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 ">Course Description</label>
                    <textarea 
                      rows="4" 
                      value={courseForm.description}
                      onChange={(e) => setCourseForm(prev => ({ ...prev, description: e.target.value }))}
                      className="mt-1.5 block w-full px-4 py-3 border border-slate-250 rounded-xl shadow-sm text-sm focus:ring-[#0f62fe] focus:border-[#0f62fe] focus:outline-none"
                      placeholder="Type here"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 ">Course Price ($)</label>
                      <input 
                        type="number" 
                        required
                        min="0"
                        step="0.01"
                        value={courseForm.price}
                        onChange={(e) => setCourseForm(prev => ({ ...prev, price: e.target.value }))}
                        className="mt-1.5 block w-full px-4 py-3 border border-slate-250 rounded-xl shadow-sm text-sm focus:ring-[#0f62fe] focus:border-[#0f62fe] focus:outline-none" 
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700  flex items-center justify-between">
                        <span>Course Thumbnail</span>
                        {courseForm.thumbnailUrl && <span className="text-xs text-green-600 font-bold">Image ready</span>}
                      </label>
                      <div className="mt-1.5 flex items-center space-x-4">
                        <label className="flex items-center space-x-2 px-4 py-3 bg-blue-50  border border-blue-200 rounded-xl text-blue-700 text-sm font-bold cursor-pointer hover:bg-blue-100 transition">
                          <Upload className="w-4 h-4" />
                          <span>Choose File</span>
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleCourseFileUpload}
                            className="hidden" 
                          />
                        </label>
                        {courseForm.thumbnailUrl && (
                          <img 
                            src={courseForm.thumbnailUrl} 
                            alt="Preview" 
                            className="w-16 h-10 object-cover rounded-lg border border-slate-200  shadow-sm" 
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button 
                      type="submit" 
                      className="px-6 py-3 bg-black hover:bg-slate-900 text-white rounded-xl font-bold shadow-sm transition-all text-sm w-32 uppercase"
                    >
                      ADD
                    </button>
                  </div>
                </form>
              ) : (
                /* Step 2: Add Curriculum */
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Curriculum forms */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Add Chapter Form */}
                    <form onSubmit={handleAddChapter} className="bg-white  border border-slate-200  p-6 rounded-xl shadow-sm space-y-4">
                      <h3 className="font-bold text-slate-800  text-base">Add New Chapter</h3>
                      <div className="flex space-x-3">
                        <input 
                          type="text" 
                          required
                          value={chapterTitle}
                          onChange={(e) => setChapterTitle(e.target.value)}
                          className="flex-grow px-4 py-2.5 border border-slate-250 rounded-xl text-sm focus:ring-[#0f62fe] focus:outline-none"
                          placeholder="Chapter Title (e.g. Introduction to React)"
                        />
                        <button 
                          type="submit" 
                          className="px-5 py-2.5 bg-[#0f62fe] text-white rounded-xl text-sm font-bold flex items-center space-x-1.5 hover:bg-blue-700 transition"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add</span>
                        </button>
                      </div>
                    </form>

                    {/* Add Lecture Form */}
                    {createdCourse.chapters?.length > 0 && (
                      <form onSubmit={handleAddLecture} className="bg-white  border border-slate-200  p-6 rounded-xl shadow-sm space-y-4">
                        <h3 className="font-bold text-slate-800  text-base">Add Lecture to Chapter</h3>
                        
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Select Chapter</label>
                            <select 
                              required
                              value={selectedChapterId} 
                              onChange={(e) => setSelectedChapterId(e.target.value)}
                              className="mt-1.5 block w-full px-4 py-2.5 border border-slate-250 rounded-xl text-sm bg-white  focus:outline-none"
                            >
                              <option value="">-- Choose Chapter --</option>
                              {createdCourse.chapters.map(c => (
                                <option key={c.id} value={c.id}>{c.title}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Lecture Title</label>
                            <input 
                              type="text" 
                              required
                              value={lectureForm.title}
                              onChange={(e) => setLectureForm(prev => ({ ...prev, title: e.target.value }))}
                              className="mt-1.5 block w-full px-4 py-2.5 border border-slate-250 rounded-xl text-sm focus:outline-none"
                              placeholder="Lecture Title"
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Video URL / Video Embed</label>
                              <input 
                                type="text" 
                                required
                                value={lectureForm.videoUrl}
                                onChange={(e) => setLectureForm(prev => ({ ...prev, videoUrl: e.target.value }))}
                                className="mt-1.5 block w-full px-4 py-2.5 border border-slate-250 rounded-xl text-sm focus:outline-none"
                                placeholder="e.g. https://www.youtube.com/watch?v=..."
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider">Duration (Seconds)</label>
                              <input 
                                type="number" 
                                required
                                value={lectureForm.durationSeconds}
                                onChange={(e) => setLectureForm(prev => ({ ...prev, durationSeconds: e.target.value }))}
                                className="mt-1.5 block w-full px-4 py-2.5 border border-slate-250 rounded-xl text-sm focus:outline-none"
                                placeholder="600"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end pt-2">
                          <button 
                            type="submit" 
                            className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold flex items-center space-x-1.5 hover:bg-emerald-700 transition"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Lecture</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Sidebar Preview */}
                  <div className="bg-white  border border-slate-200  p-6 rounded-xl shadow-sm h-fit space-y-4">
                    <h3 className="font-extrabold text-slate-800  border-b pb-2 flex items-center space-x-2">
                      <Book className="w-5 h-5 text-blue-600 " />
                      <span>Curriculum Overview</span>
                    </h3>
                    <div className="divide-y divide-slate-100  max-h-[350px] overflow-y-auto pr-2">
                      {createdCourse.chapters?.map((chapter) => (
                        <div key={chapter.id} className="py-3 space-y-2">
                          <div className="font-bold text-sm text-slate-800 ">{chapter.title}</div>
                          <ul className="pl-4 space-y-1.5">
                            {chapter.lectures?.map((lecture) => (
                              <li key={lecture.id} className="flex items-center space-x-2 text-xs text-slate-500">
                                <Video className="w-3.5 h-3.5 text-slate-400" />
                                <span className="truncate">{lecture.title}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {(!createdCourse.chapters || createdCourse.chapters.length === 0) && (
                        <p className="text-slate-400 text-sm py-4">No chapters added yet.</p>
                      )}
                    </div>
                    <button 
                      onClick={() => {
                        toast.success('Course created successfully!');
                        fetchDashboardData();
                        setActiveTab('courses');
                        setCreatedCourse(null);
                      }}
                      className="w-full py-3 bg-[#0f62fe] hover:bg-blue-700 text-white font-bold rounded-xl text-sm shadow transition"
                    >
                      Finish & Publish
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MY COURSES */}
          {activeTab === 'courses' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-800 ">My Courses</h2>
              </div>

              <div className="bg-white  border border-slate-200  rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-150">
                    <thead className="bg-slate-50 ">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">All Courses</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Earnings</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Students</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Course Status</th>
                        <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white  divide-y divide-slate-100  text-sm">
                      {myCourses.map((c) => {
                        const courseStudents = students.filter(e => e.course.id === c.id);
                        const courseEarnings = courseStudents.reduce((sum, e) => sum + e.pricePaid, 0);

                        return (
                          <tr key={c.id} className="hover:bg-slate-50  transition">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center space-x-4">
                                <div className="w-16 h-10 bg-slate-100 border border-slate-200  rounded-lg overflow-hidden flex-shrink-0 shadow-sm">
                                  {c.thumbnailUrl ? (
                                    <img src={c.thumbnailUrl} alt={c.title} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-100">
                                      <Book className="w-4 h-4" />
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <div className="font-semibold text-slate-900  leading-snug">{c.title}</div>
                                  <div className="text-xs text-slate-400 mt-0.5">${c.price} &bull; {c.discountPercent}% off</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap font-bold text-slate-700 ">
                              ${courseEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-slate-500 font-medium">
                              {courseStudents.length}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center space-x-3">
                                <button 
                                  onClick={() => togglePublishStatus(c)}
                                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                                    c.isPublished ? 'bg-[#0f62fe]' : 'bg-slate-200'
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-4 w-4 transform rounded-full bg-white  transition-transform ${
                                      c.isPublished ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                                  />
                                </button>
                                <span className="text-sm font-semibold text-slate-500">
                                  {c.isPublished ? 'Live' : 'Private'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-medium">
                              <button 
                                onClick={() => handleDeleteCourse(c.id)}
                                className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition"
                                title="Delete Course"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {myCourses.length === 0 && (
                        <tr>
                          <td colSpan="5" className="px-6 py-12 text-center text-slate-400 font-medium">
                            No courses available. Start by adding one!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ENROLLED STUDENTS */}
          {activeTab === 'students' && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-800 ">Student Enrolled</h2>
              </div>

              <div className="bg-white  border border-slate-200  rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-150">
                    <thead className="bg-slate-50 ">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">#</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Student name</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Course Title</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white  divide-y divide-slate-100  text-sm">
                      {students.map((e, index) => (
                        <tr key={e.id} className="hover:bg-slate-50  transition">
                          <td className="px-6 py-4 whitespace-nowrap text-slate-400 font-medium">{index + 1}</td>
                          <td className="px-6 py-4 whitespace-nowrap flex items-center space-x-3">
                            <div className="w-7 h-7 rounded-full bg-slate-150 flex items-center justify-center text-slate-600  font-bold uppercase text-xs">
                              {e.student.name.charAt(0)}
                            </div>
                            <span className="font-semibold text-slate-800 ">{e.student.name}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-600  font-medium">{e.course.title}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-slate-400 font-medium">
                            {new Date(e.enrolledAt).toLocaleDateString('en-GB', {
                              day: '2-digit', month: 'short', year: 'numeric'
                            })}
                          </td>
                        </tr>
                      ))}
                      {students.length === 0 && (
                        <tr>
                          <td colSpan="4" className="px-6 py-12 text-center text-slate-400 font-medium">
                            No student enrollments found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Premium Footer */}
      <footer className="bg-white  border-t border-slate-200  px-8 py-5 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 text-xs text-slate-400">
        <div className="flex items-center space-x-3">
          <img src={logo} alt="Learnify Logo" className="w-6 h-6 object-contain rounded-md" />
          <span>All rights reserved. Copyright @ Learnify</span>
        </div>
        <div className="flex space-x-4">
          <a href="#" className="hover:text-slate-600  transition">
            {/* Custom SVG Facebook Icon */}
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
            </svg>
          </a>
          <a href="#" className="hover:text-slate-600  transition">
            {/* Custom SVG Twitter Icon */}
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
            </svg>
          </a>
          <a href="#" className="hover:text-slate-600  transition">
            {/* Custom SVG Instagram Icon */}
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
};

export default EducatorDashboard;
