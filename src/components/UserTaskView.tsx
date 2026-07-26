import React, { useState } from 'react';
import { Task } from '../types';
import { CheckIcon, CloseIcon, LocationIcon } from './Icons';

interface UserTaskViewProps {
    tasks: Task[];
    userName: string;
    onUpdateTask: (task: Task) => void;
}

const UserTaskView: React.FC<UserTaskViewProps> = ({ tasks, userName, onUpdateTask }) => {
    const myTasks = tasks.filter(t => t.assigned_to === userName);
    const [loadingId, setLoadingId] = useState<string | null>(null);

    const handleAction = (task: Task, action: 'Accept' | 'Reject' | 'Complete') => {
        setLoadingId(task.id);

        if (action === 'Complete') {
            if (!navigator.geolocation) {
                alert('Geolocation is not supported by your browser');
                setLoadingId(null);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    const updatedTask: Task = {
                        ...task,
                        status: 'Completed',
                        completion_location: { lat: latitude, lng: longitude }
                    };
                    onUpdateTask(updatedTask);
                    setLoadingId(null);
                },
                (error) => {
                    alert('Unable to retrieve location. Please enable GPS.');
                    setLoadingId(null);
                }
            );
        } else {
            const updatedTask: Task = {
                ...task,
                status: action === 'Accept' ? 'In Progress' : 'Rejected'
            };
            onUpdateTask(updatedTask);
            setLoadingId(null);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'In Progress': return 'bg-blue-100 text-blue-800';
            case 'Completed': return 'bg-green-100 text-green-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto h-full overflow-y-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">My Tasks</h1>

            {myTasks.length === 0 ? (
                <div className="text-center text-gray-500 py-10 bg-white rounded-xl shadow-sm">
                    No tasks assigned to you.
                </div>
            ) : (
                <div className="space-y-4">
                    {myTasks.map(task => (
                        <div key={task.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800">{task.title}</h3>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                                            {task.status}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded text-xs font-medium border ${task.priority === 'High' ? 'border-red-200 text-red-700' : 'border-gray-200 text-gray-600'}`}>
                                            {task.priority} Priority
                                        </span>
                                    </div>
                                </div>
                                <div className="text-sm text-gray-500">
                                    Due: {task.due_date}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-4 border-t pt-4">
                                {task.status === 'Pending' && (
                                    <>
                                        <button
                                            onClick={() => handleAction(task, 'Reject')}
                                            disabled={loadingId === task.id}
                                            className="px-4 py-2 text-red-600 font-medium hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                                        >
                                            <CloseIcon /> Reject
                                        </button>
                                        <button
                                            onClick={() => handleAction(task, 'Accept')}
                                            disabled={loadingId === task.id}
                                            className="px-6 py-2 bg-brand-primary text-white font-medium rounded-lg hover:bg-brand-dark transition-colors shadow-sm flex items-center gap-2"
                                        >
                                            <CheckIcon /> Accept Task
                                        </button>
                                    </>
                                )}

                                {task.status === 'In Progress' && (
                                    <button
                                        onClick={() => handleAction(task, 'Complete')}
                                        disabled={loadingId === task.id}
                                        className="px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors shadow-sm flex items-center gap-2 w-full sm:w-auto justify-center"
                                    >
                                        {loadingId === task.id ? (
                                            <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                                        ) : (
                                            <LocationIcon />
                                        )}
                                        Mark Done & Save Location
                                    </button>
                                )}

                                {task.status === 'Completed' && (
                                    <div className="text-sm text-green-600 flex items-center gap-1 font-medium">
                                        <CheckIcon /> Completed at {task.completion_location ? `${task.completion_location.lat.toFixed(4)}, ${task.completion_location.lng.toFixed(4)}` : 'Unknown Location'}
                                    </div>
                                )}

                                {task.status === 'Rejected' && (
                                    <div className="text-sm text-red-600 font-medium">
                                        Task Rejected
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserTaskView;
