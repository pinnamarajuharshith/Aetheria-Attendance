import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { AcademicCapIcon, PlusIcon, PlayIcon, CheckCircleIcon, TrashIcon } from './Icons';

interface Course {
    id: string;
    title: string;
    description: string;
    video_url: string;
    created_at: string;
}

interface UserCourse {
    id: string;
    user_id: string;
    course_id: string;
    progress: number;
    status: 'Not Started' | 'In Progress' | 'Completed';
    completed_at?: string;
}

interface LMSProps {
    currentUser: any;
}

const LMS: React.FC<LMSProps> = ({ currentUser }) => {
    const isAdmin = ['Super Admin', 'Admin', 'Company Admin', 'Master Admin'].includes(currentUser?.role);
    const [courses, setCourses] = useState<Course[]>([]);
    const [userCourses, setUserCourses] = useState<UserCourse[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newCourse, setNewCourse] = useState<Partial<Course>>({});
    const [activeCourse, setActiveCourse] = useState<Course | null>(null);

    useEffect(() => {
        fetchCourses();
        fetchUserProgress();
    }, []);

    const fetchCourses = async () => {
        const { data } = await supabase.from('courses').select('*').order('created_at', { ascending: false });
        if (data) setCourses(data);
    };

    const fetchUserProgress = async () => {
        const { data } = await supabase.from('user_courses').select('*').eq('user_id', currentUser.email);
        if (data) setUserCourses(data);
    };

    const handleSaveCourse = async () => {
        if (!newCourse.title || !newCourse.video_url) return;

        let finalUrl = newCourse.video_url || '';
        try {
            // Extract src if user pasted an entire <iframe> tag
            const srcMatch = finalUrl.match(/src="([^"]+)"/);
            if (srcMatch && srcMatch[1]) {
                finalUrl = srcMatch[1];
            }

            if (finalUrl.includes('youtube.com/watch?v=')) {
                const urlParams = new URLSearchParams(new URL(finalUrl).search);
                const videoId = urlParams.get('v');
                if (videoId) finalUrl = `https://www.youtube.com/embed/${videoId}`;
            } else if (finalUrl.includes('youtu.be/')) {
                const videoId = finalUrl.split('youtu.be/')[1].split('?')[0];
                if (videoId) finalUrl = `https://www.youtube.com/embed/${videoId}`;
            }
        } catch (e) {
            console.error('Failed to parse URL', e);
        }

        const payload = { ...newCourse, video_url: finalUrl };

        if (payload.id) {
            await supabase.from('courses').update(payload).eq('id', payload.id);
        } else {
            await supabase.from('courses').insert([payload]);
        }
        
        setIsModalOpen(false);
        setNewCourse({});
        fetchCourses();
    };

    const startCourse = async (course: Course) => {
        setActiveCourse(course);

        // Check if already started
        const existing = userCourses.find(uc => uc.course_id === course.id);
        if (!existing) {
            const { data } = await supabase.from('user_courses').insert([{
                user_id: currentUser.email,
                course_id: course.id,
                progress: 0,
                status: 'In Progress'
            }]).select().single();
            if (data) setUserCourses([...userCourses, data]);
        }
    };

    const markCompleted = async () => {
        if (!activeCourse) return;

        await supabase.from('user_courses').update({
            status: 'Completed',
            progress: 100,
            completed_at: new Date().toISOString()
        }).eq('user_id', currentUser.email).eq('course_id', activeCourse.id);

        setActiveCourse(null);
        fetchUserProgress();
    };

    const getStatus = (courseId: string) => {
        const uc = userCourses.find(c => c.course_id === courseId);
        return uc ? uc.status : 'Not Started';
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <AcademicCapIcon className="text-purple-600" /> Learning Center
                </h1>
                {isAdmin && (
                    <button
                        onClick={() => { setNewCourse({}); setIsModalOpen(true); }}
                        className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 flex items-center gap-2 shadow-sm"
                    >
                        <PlusIcon /> Add Course
                    </button>
                )}
            </div>

            {activeCourse ? (
                <div className="bg-white p-6 rounded-xl shadow-lg animate-fade-in">
                    <button onClick={() => setActiveCourse(null)} className="text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1">
                        ← Back to Courses
                    </button>
                    <h2 className="text-2xl font-bold mb-4">{activeCourse.title}</h2>
                    <div className="aspect-video bg-black rounded-xl mb-6 overflow-hidden relative">
                        {activeCourse.video_url ? (
                            <iframe
                                className="absolute top-0 left-0 w-full h-full"
                                src={activeCourse.video_url}
                                title="Course Video"
                                frameBorder="0"
                                allowFullScreen
                            />
                        ) : (
                            <div className="flex items-center justify-center w-full h-full text-white text-center">
                                <div>
                                    <PlayIcon className="w-16 h-16 mx-auto mb-2 opacity-50" />
                                    <p>Video Not Available</p>
                                </div>
                            </div>
                        )}
                    </div>
                    <p className="text-gray-700 mb-6">{activeCourse.description}</p>
                    <button
                        onClick={markCompleted}
                        className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-bold flex items-center gap-2"
                    >
                        <CheckCircleIcon /> Mark as Completed
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map(course => {
                        const status = getStatus(course.id);
                        return (
                            <div key={course.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all group">
                                <div className="h-40 bg-gray-100 rounded-lg mb-4 flex items-center justify-center group-hover:bg-gray-200 transition-colors">
                                    <PlayIcon className="w-12 h-12 text-gray-400" />
                                </div>
                                <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-1 flex-1">{course.title}</h3>
                                    {isAdmin && (
                                        <div className="flex gap-2">
                                            <button onClick={(e) => { e.stopPropagation(); setNewCourse(course); setIsModalOpen(true); }} className="text-blue-500 hover:text-blue-700 p-1 text-xs font-semibold">
                                                Edit
                                            </button>
                                            <button onClick={(e) => { e.stopPropagation(); supabase.from('courses').delete().eq('id', course.id).then(()=>setCourses(courses.filter(c=>c.id!==course.id))) }} className="text-red-500 hover:text-red-700 p-1">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-gray-500 mb-4 line-clamp-2">{course.description}</p>

                                <div className="flex justify-between items-center mt-auto">
                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${status === 'Completed' ? 'bg-green-100 text-green-700' :
                                            status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-gray-100 text-gray-600'
                                        }`}>
                                        {status}
                                    </span>
                                    <button
                                        onClick={() => startCourse(course)}
                                        className="text-[#004F8F] font-medium text-sm hover:underline"
                                    >
                                        {status === 'Not Started' ? 'Start Learning' : 'Continue'}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-scale-in">
                        <h3 className="text-xl font-bold mb-4">{newCourse.id ? 'Edit Course' : 'Add New Course'}</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course Title</label>
                                <input
                                    type="text"
                                    value={newCourse.title}
                                    onChange={e => setNewCourse({ ...newCourse, title: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    rows={3}
                                    value={newCourse.description}
                                    onChange={e => setNewCourse({ ...newCourse, description: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Video URL <span className="text-xs text-gray-500 font-normal">(Use YouTube Embed Link)</span></label>
                                <input
                                    type="text"
                                    value={newCourse.video_url}
                                    onChange={e => setNewCourse({ ...newCourse, video_url: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    placeholder="https://www.youtube.com/embed/..."
                                />
                                <p className="text-xs text-gray-500 mt-1">Example: https://www.youtube.com/embed/dQw4w9WgXcQ</p>
                            </div>
                            <div className="flex justify-end gap-2 pt-4">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveCourse}
                                    className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800"
                                >
                                    {newCourse.id ? 'Save Changes' : 'Create Course'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LMS;
