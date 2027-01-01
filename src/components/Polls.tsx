import React, { useState, useEffect } from 'react';
import { PlusIcon, TrashIcon, ChartBarIcon, CheckCircleIcon } from './Icons';

interface Poll {
    id: string;
    question: string;
    options: string[];
    is_active: boolean;
    created_at: string;
}

interface PollVote {
    poll_id: string;
    user_id: string;
    option_index: number;
}

interface PollsProps {
    currentUser: any;
}

const Polls: React.FC<PollsProps> = ({ currentUser }) => {
    const [polls, setPolls] = useState<Poll[]>([]);
    const [votes, setVotes] = useState<PollVote[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPoll, setNewPoll] = useState({ question: '', options: ['', ''] });

    useEffect(() => {
        fetchPolls();
        fetchVotes();
    }, []);

    const fetchPolls = async () => {
        try {
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ table: 'polls', action: 'select' })
            });
            const json = await res.json();
            if (json.data) {
                const parsedData = json.data.map((p: any) => ({ 
                    ...p, 
                    options: typeof p.options === 'string' ? JSON.parse(p.options) : p.options 
                }));
                setPolls(parsedData.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
            }
        } catch (error) {
            console.error('Error fetching polls:', error);
        }
    };

    const fetchVotes = async () => {
        try {
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ table: 'poll_votes', action: 'select' })
            });
            const json = await res.json();
            if (json.data) setVotes(json.data);
        } catch (error) {
            console.error('Error fetching votes:', error);
        }
    };

    const handleCreatePoll = async () => {
        if (!newPoll.question || newPoll.options.some(o => !o.trim())) return;

        try {
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table: 'polls',
                    action: 'insert',
                    insertData: {
                        question: newPoll.question,
                        options: JSON.stringify(newPoll.options),
                        is_active: true
                    }
                })
            });
            const json = await res.json();
            if (json.data) {
                const inserted = json.data;
                const parsed = {
                    ...inserted,
                    options: typeof inserted.options === 'string' ? JSON.parse(inserted.options) : inserted.options
                };
                setPolls([parsed, ...polls]);
                setIsModalOpen(false);
                setNewPoll({ question: '', options: ['', ''] });
            }
        } catch (error) {
            console.error('Error creating poll:', error);
        }
    };

    const handleDeletePoll = async (id: string) => {
        try {
            await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table: 'polls',
                    action: 'delete',
                    filters: [{ column: 'id', operator: 'eq', value: id }]
                })
            });
            setPolls(polls.filter(p => p.id !== id));
        } catch (error) {
            console.error('Error deleting poll:', error);
        }
    };

    const handleVote = async (pollId: string, optionIndex: number) => {
        const existingVote = votes.find(v => v.poll_id === pollId && v.user_id === currentUser.id);
        
        try {
            if (existingVote) {
                if (existingVote.option_index === optionIndex) return; // clicking same option does nothing

                // Delete old vote
                await fetch('/api/query', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        table: 'poll_votes',
                        action: 'delete',
                        filters: [
                            { column: 'poll_id', operator: 'eq', value: pollId },
                            { column: 'user_id', operator: 'eq', value: currentUser.id }
                        ]
                    })
                });
            }

            // Insert new vote
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table: 'poll_votes',
                    action: 'insert',
                    insertData: {
                        poll_id: pollId,
                        user_id: currentUser.id,
                        option_index: optionIndex
                    }
                })
            });
            const json = await res.json();
            
            if (json.data) {
                if (existingVote) {
                    setVotes([...votes.filter(v => !(v.poll_id === pollId && v.user_id === currentUser.id)), json.data]);
                } else {
                    setVotes([...votes, json.data]);
                }
            }
        } catch (error) {
            console.error('Error voting:', error);
            alert('Failed to cast vote.');
        }
    };

    const getVoteCount = (pollId: string, optionIndex: number) => {
        return votes.filter(v => v.poll_id === pollId && v.option_index === optionIndex).length;
    };

    const getTotalVotes = (pollId: string) => {
        return votes.filter(v => v.poll_id === pollId).length;
    };

    const getVotePercentage = (pollId: string, optionIndex: number) => {
        const total = getTotalVotes(pollId);
        if (total === 0) return 0;
        return Math.round((getVoteCount(pollId, optionIndex) / total) * 100);
    };

    const hasUserVoted = (pollId: string) => {
        return votes.some(v => v.poll_id === pollId && v.user_id === currentUser.id);
    };

    const getUserVoteIndex = (pollId: string) => {
        const vote = votes.find(v => v.poll_id === pollId && v.user_id === currentUser.id);
        return vote ? vote.option_index : -1;
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <ChartBarIcon className="w-6 h-6" /> Polls & Surveys
                </h1>
                {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-[#004F8F] text-white px-4 py-2 rounded-lg hover:bg-blue-800 flex items-center gap-2 shadow-sm"
                    >
                        <PlusIcon /> Create Poll
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {polls.map(poll => (
                    <div key={poll.id} className="bg-white p-6 rounded-xl shadow-sm border">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-lg font-bold text-gray-900">{poll.question}</h3>
                            {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && (
                                <button
                                    onClick={() => handleDeletePoll(poll.id)}
                                    className="text-gray-400 hover:text-red-500"
                                >
                                    <TrashIcon />
                                </button>
                            )}
                        </div>

                        <div className="space-y-3">
                            {poll.options.map((option, index) => {
                                const isVoted = hasUserVoted(poll.id);
                                const percentage = getVotePercentage(poll.id, index);
                                const isMyVote = getUserVoteIndex(poll.id) === index;

                                return (
                                    <div key={index} className="relative">
                                        <button
                                            onClick={() => handleVote(poll.id, index)}
                                            className={`w-full text-left p-3 rounded-lg border transition-all relative z-10 flex justify-between items-center hover:bg-blue-50 hover:border-blue-300 ${isMyVote ? 'border-[#004F8F] bg-blue-50 font-semibold' : 'border-gray-200'}`}
                                        >
                                            <span className={isMyVote ? "text-[#004F8F]" : "text-gray-700"}>{option}</span>
                                            {isVoted && (
                                                <span className="text-sm font-bold text-gray-500">{percentage}%</span>
                                            )}
                                        </button>
                                        {isVoted && (
                                            <div
                                                className={`absolute top-0 left-0 h-full rounded-lg z-0 transition-all duration-500 ${isMyVote ? 'bg-blue-200/50' : 'bg-gray-100'}`}
                                                style={{ width: `${percentage}%` }}
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-4 text-xs text-gray-500 text-right">
                            Total Votes: {getTotalVotes(poll.id)}
                        </div>
                    </div>
                ))}

                {polls.length === 0 && (
                    <div className="col-span-full text-center py-10 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        No active polls.
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-scale-in">
                        <h3 className="text-xl font-bold mb-4">Create New Poll</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Question</label>
                                <input
                                    type="text"
                                    value={newPoll.question}
                                    onChange={e => setNewPoll({ ...newPoll, question: e.target.value })}
                                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#004F8F] outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Options</label>
                                {newPoll.options.map((option, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        placeholder={`Option ${index + 1}`}
                                        value={option}
                                        onChange={e => {
                                            const newOptions = [...newPoll.options];
                                            newOptions[index] = e.target.value;
                                            setNewPoll({ ...newPoll, options: newOptions });
                                        }}
                                        className="w-full p-2 border rounded-lg mb-2 focus:ring-2 focus:ring-[#004F8F] outline-none"
                                    />
                                ))}
                                <button
                                    onClick={() => setNewPoll({ ...newPoll, options: [...newPoll.options, ''] })}
                                    className="text-sm text-[#004F8F] hover:underline"
                                >
                                    + Add Option
                                </button>
                            </div>
                            <div className="flex justify-end gap-2 pt-4">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreatePoll}
                                    className="px-4 py-2 bg-[#004F8F] text-white rounded-lg hover:bg-blue-800"
                                >
                                    Create Poll
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Polls;
