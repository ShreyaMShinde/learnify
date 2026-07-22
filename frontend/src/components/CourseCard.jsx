import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

const CourseCard = ({ course }) => {
  const discountPrice = course.price * (1 - course.discountPercent / 100);
  
  // Dynamic but deterministic ratings & enrollments to fill out mockup data cleanly
  const rating = ((course.id * 7) % 5) * 0.1 + 4.4; // between 4.4 and 4.8
  const ratingCount = (course.id * 29) % 200 + 45;
  
  // Pick a realistic category tag based on title keywords
  let categoryTag = 'Development';
  const titleLower = course.title.toLowerCase();
  if (titleLower.includes('react') || titleLower.includes('router') || titleLower.includes('js')) {
    categoryTag = 'React JS';
  } else if (titleLower.includes('ai') || titleLower.includes('saas') || titleLower.includes('image')) {
    categoryTag = 'Full Stack';
  } else if (titleLower.includes('java') || titleLower.includes('spring')) {
    categoryTag = 'Spring Boot';
  }

  return (
    <Link 
      to={`/courses/${course.id}`} 
      className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition duration-200 flex flex-col h-full cursor-pointer"
    >
      <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
        {course.thumbnailUrl ? (
          <img 
            src={course.thumbnailUrl} 
            alt={course.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            <BookOpen className="w-12 h-12 stroke-1" />
          </div>
        )}
        <span className="absolute top-3 left-3 bg-[#0f62fe] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-sm">
          {categoryTag}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-slate-800 font-bold text-sm leading-snug line-clamp-2 mb-1.5 group-hover:text-[#0f62fe] transition">
          {course.title}
        </h3>
        
        <p className="text-xs text-slate-500 font-medium mb-2">
          {course.instructor?.name || 'Richard James'}
        </p>

        {/* Rating Block */}
        <div className="flex items-center space-x-1 mb-3">
          <span className="text-xs font-bold text-amber-600">{rating.toFixed(1)}</span>
          <div className="flex text-amber-500">
            {[...Array(5)].map((_, i) => (
              <svg key={i} className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
            ))}
          </div>
          <span className="text-xs text-slate-400">({ratingCount})</span>
        </div>

        <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between">
          <span className="text-sm font-extrabold text-slate-900">
            ${discountPrice.toFixed(2)}
          </span>
          {course.discountPercent > 0 && (
            <span className="text-xs text-slate-400 line-through">
              ${course.price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
