import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { toast } from 'react-toastify';
import { CheckSquare, Square, PlayCircle, ChevronDown, ChevronUp, BookOpen, Award } from 'lucide-react';

const CoursePlayer = () => {
  const { id } = useParams();
  const { axiosInstance } = useContext(AppContext);
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState([]);
  const [activeLecture, setActiveLecture] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedChapters, setExpandedChapters] = useState({});

  useEffect(() => {
    fetchCourseAndProgress();
  }, [id]);

  const fetchCourseAndProgress = async () => {
    try {
      const courseRes = await axiosInstance.get(`/api/courses/${id}`);
      setCourse(courseRes.data);

      const progressRes = await axiosInstance.get(`/api/student/courses/${id}/progress`);
      setProgress(progressRes.data);

      // Set first lecture as active if exists
      if (courseRes.data.chapters?.length > 0) {
        const firstChapter = courseRes.data.chapters[0];
        if (firstChapter.lectures?.length > 0) {
          setActiveLecture(firstChapter.lectures[0]);
        }
        
        // Expand first chapter by default
        setExpandedChapters({ [firstChapter.id]: true });
      }

      setLoading(false);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load course content. Make sure you are enrolled.');
      navigate(`/courses/${id}`);
      setLoading(false);
    }
  };

  const isLectureCompleted = (lectureId) => {
    return progress.some(p => p.lecture.id === lectureId && p.isCompleted);
  };

  const handleToggleComplete = async (lectureId) => {
    const isCompleted = isLectureCompleted(lectureId);
    try {
      const res = await axiosInstance.post(`/api/student/lectures/${lectureId}/complete`, null, {
        params: { isCompleted: !isCompleted }
      });
      
      // Update local progress state
      setProgress(prev => {
        const exists = prev.some(p => p.lecture.id === lectureId);
        if (exists) {
          return prev.map(p => p.lecture.id === lectureId ? res.data : p);
        } else {
          return [...prev, res.data];
        }
      });
    } catch (err) {
      toast.error('Failed to update progress');
    }
  };

  const toggleChapter = (chapterId) => {
    setExpandedChapters(prev => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-20 text-gray-500">
        Course not found.
      </div>
    );
  }

  const totalLectures = course.chapters?.reduce((sum, ch) => sum + (ch.lectures?.length || 0), 0) || 0;
  const completedLectures = progress.filter(p => p.isCompleted).length;
  const progressPercent = totalLectures > 0 ? Math.round((completedLectures / totalLectures) * 100) : 0;

  const getYoutubeEmbedUrl = (url) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    return url;
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 flex flex-col lg:flex-row">
      {/* Video Content Panel */}
      <div className="flex-grow p-6 lg:p-10 space-y-6">
        {activeLecture ? (
          <div className="space-y-6">
            {/* Embed Video or Mock Player */}
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg relative flex items-center justify-center">
              {activeLecture.videoUrl ? (
                // Simple support for Youtube embed if matches youtube, otherwise standard video tag or mock
                activeLecture.videoUrl.includes('youtube.com') || activeLecture.videoUrl.includes('youtu.be') ? (
                  <iframe
                    src={getYoutubeEmbedUrl(activeLecture.videoUrl)}
                    title={activeLecture.title}
                    className="w-full h-full"
                    allowFullScreen
                  />
                ) : (
                  <video 
                    src={activeLecture.videoUrl} 
                    controls 
                    className="w-full h-full"
                  />
                )
              ) : (
                <div className="text-center text-gray-400 space-y-2">
                  <PlayCircle className="w-16 h-16 stroke-1 mx-auto" />
                  <p>No video url specified for this lecture.</p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{activeLecture.title}</h1>
                <p className="text-sm text-gray-500 mt-1">Duration: {Math.round(activeLecture.durationSeconds / 60)} minutes</p>
              </div>

              <button
                onClick={() => handleToggleComplete(activeLecture.id)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl text-sm font-bold shadow-sm transition duration-150 ${
                  isLectureCompleted(activeLecture.id)
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
              >
                {isLectureCompleted(activeLecture.id) ? (
                  <>
                    <CheckSquare className="w-5 h-5" />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Square className="w-5 h-5" />
                    <span>Mark as Complete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col justify-center items-center text-gray-500 py-20">
            <BookOpen className="w-16 h-16 text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-gray-900 font-sans">No Lectures</h3>
            <p className="text-sm">There are no lectures in this course curriculum.</p>
          </div>
        )}
      </div>

      {/* Curriculum Sidebar */}
      <div className="w-full lg:w-96 bg-white border-t lg:border-t-0 lg:border-l border-gray-200 flex flex-col h-[calc(100vh-4rem)]">
        {/* Progress header */}
        <div className="p-6 border-b border-gray-200 bg-white space-y-3">
          <div className="flex justify-between items-center text-sm font-bold text-gray-700">
            <span className="flex items-center"><Award className="w-4 h-4 mr-1 text-primary-500" /> Course Progress</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-gray-400">
            {completedLectures} of {totalLectures} lectures completed
          </p>
        </div>

        {/* Chapters list */}
        <div className="flex-grow overflow-y-auto divide-y divide-gray-100">
          {course.chapters?.map((chapter) => {
            const isExpanded = expandedChapters[chapter.id];
            return (
              <div key={chapter.id} className="bg-white">
                <button
                  onClick={() => toggleChapter(chapter.id)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition duration-150"
                >
                  <span className="font-bold text-sm text-gray-800 text-left line-clamp-1">{chapter.title}</span>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                </button>

                {isExpanded && (
                  <div className="divide-y divide-gray-100">
                    {chapter.lectures?.map((lecture) => {
                      const isActive = activeLecture?.id === lecture.id;
                      const isDone = isLectureCompleted(lecture.id);
                      return (
                        <div
                          key={lecture.id}
                          className={`flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition duration-150 ${
                            isActive ? 'bg-primary-50 border-r-4 border-primary-500' : ''
                          }`}
                        >
                          <div 
                            onClick={() => setActiveLecture(lecture)}
                            className="flex items-center space-x-3 flex-grow"
                          >
                            <PlayCircle className={`w-4 h-4 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                            <span className={`text-sm font-semibold ${isActive ? 'text-primary-700' : 'text-gray-700'} line-clamp-2`}>
                              {lecture.title}
                            </span>
                          </div>
                          
                          <button
                            onClick={() => handleToggleComplete(lecture.id)}
                            className="text-gray-400 hover:text-primary-600 p-1"
                          >
                            {isDone ? (
                              <CheckSquare className="w-4 h-4 text-emerald-500" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CoursePlayer;
