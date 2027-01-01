import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { StarIcon, PlusIcon, UserIcon } from './Icons';

interface Review {
    id: string;
    employee_id: string;
    reviewer_id: string;
    review_date: string;
    rating: number;
    comments: string;
    goals: string;
    employee_name?: string; // Joined field
}

interface PerformanceReviewProps {
    currentUser: any;
    employees: any[];
}

const PerformanceReview: React.FC<PerformanceReviewProps> = ({ currentUser, employees }) => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newReview, setNewReview] = useState<Partial<Review>>({
        rating: 5,
        review_date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        let query = supabase.from('performance_reviews').select('*');

        if (!['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role)) {
            query = query.eq('employee_id', currentUser.email);
        }

        const { data } = await query;
        if (data) {
            // Join with employee names manually since we don't have a foreign key relation setup for easy joining in one query or if we want to keep it simple
            const enrichedData = data.map(review => {
                const emp = employees.find(e => e.email === review.employee_id);
                return { ...review, employee_name: emp ? `${emp.first_name} ${emp.last_name}` : review.employee_id };
            });
            setReviews(enrichedData);
        }
    };

    const handleSubmit = async () => {
        if (!newReview.employee_id || !newReview.comments) {
            alert('Please select an employee and provide comments.');
            return;
        }

        const payload = {
            ...newReview,
            reviewer_id: currentUser.email
        };

        await supabase.from('performance_reviews').insert([payload]);
        setIsModalOpen(false);
        setNewReview({ rating: 5, review_date: new Date().toISOString().split('T')[0], comments: '', goals: '' });
        fetchReviews();
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <StarIcon className="text-yellow-500" /> Performance Reviews
                </h1>
                {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 flex items-center gap-2 shadow-sm"
                    >
                        <PlusIcon /> New Review
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 gap-6">
                {reviews.map(review => (
                    <div key={review.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                    <UserIcon />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900">{review.employee_name}</h3>
                                    <p className="text-sm text-gray-500">Reviewed on {review.review_date}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full border border-yellow-100">
                                <span className="font-bold text-yellow-700">{review.rating}</span>
                                <StarIcon className="w-4 h-4 text-yellow-500 fill-current" />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-1">Feedback</h4>
                                <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{review.comments}</p>
                            </div>
                            {review.goals && (
                                <div>
                                    <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-1">Goals</h4>
                                    <p className="text-gray-600 bg-blue-50 p-3 rounded-lg">{review.goals}</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {reviews.length === 0 && (
                    <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        No reviews found.
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-scale-in">
                        <h3 className="text-xl font-bold mb-4 text-gray-800">New Performance Review</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                                <select
                                    value={newReview.employee_id}
                                    onChange={e => setNewReview({ ...newReview, employee_id: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                >
                                    <option value="">Select Employee</option>
                                    {employees.map(emp => (
                                        <option key={emp.email} value={emp.email}>{emp.first_name} {emp.last_name} ({emp.email})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                    <input
                                        type="date"
                                        value={newReview.review_date}
                                        onChange={e => setNewReview({ ...newReview, review_date: e.target.value })}
                                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Rating (1-5)</label>
                                    <select
                                        value={newReview.rating}
                                        onChange={e => setNewReview({ ...newReview, rating: Number(e.target.value) })}
                                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    >
                                        {[1, 2, 3, 4, 5].map(r => <option key={r} value={r}>{r} Stars</option>)}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Feedback / Comments</label>
                                <textarea
                                    rows={4}
                                    value={newReview.comments}
                                    onChange={e => setNewReview({ ...newReview, comments: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    placeholder="Enter detailed feedback..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Goals for Next Period</label>
                                <textarea
                                    rows={2}
                                    value={newReview.goals}
                                    onChange={e => setNewReview({ ...newReview, goals: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    placeholder="Set goals..."
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-4 border-t mt-2">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800"
                                >
                                    Submit Review
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PerformanceReview;
