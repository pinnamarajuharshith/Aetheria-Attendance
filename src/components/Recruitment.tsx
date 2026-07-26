import React, { useState, useEffect } from 'react';
import { BriefcaseIcon, PlusIcon, UserIcon, TrashIcon } from './Icons';
import { supabase } from '../supabaseClient';

type CandidateStatus = 'Applied' | 'Screening' | 'Interview' | 'Offered';

interface Candidate {
    id: string;
    name: string;
    role: string;
    status: CandidateStatus;
}

interface RecruitmentProps {
    currentUser?: any;
}

const Recruitment: React.FC<RecruitmentProps> = ({ currentUser }) => {
    const [candidates, setCandidates] = useState<Candidate[]>([
        { id: '1', name: 'Alex Johnson', role: 'Product Manager', status: 'Applied' },
        { id: '2', name: 'Sarah Williams', role: 'Frontend Engineer', status: 'Screening' },
        { id: '3', name: 'Mike Chen', role: 'Backend Engineer', status: 'Interview' },
        { id: '4', name: 'Emily Davis', role: 'UX Designer', status: 'Offered' },
    ]);

    const [isJobModalOpen, setIsJobModalOpen] = useState(false);
    const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);
    const [jobs, setJobs] = useState<any[]>([]);
    const [newJob, setNewJob] = useState({ title: '', department: '' });
    const [newCandidate, setNewCandidate] = useState({ name: '', role: '', status: 'Applied' as CandidateStatus });

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        const { data, error } = await supabase
            .from('job_postings')
            .select('*')
            .order('posted_date', { ascending: false });
        
        if (!error && data) {
            setJobs(data);
        }
    };

    const statuses: CandidateStatus[] = ['Applied', 'Screening', 'Interview', 'Offered'];

    const moveCandidate = (id: string, newStatus: CandidateStatus) => {
        setCandidates(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
    };

    const handlePostJob = async () => {
        if(!newJob.title) return;
        
        // Save to local database via Supabase
        const { data, error } = await supabase.from('job_postings').insert([{
            title: newJob.title,
            department: newJob.department,
            status: 'Open'
        }])
        .select();
            
        if (error) {
            console.error("Error posting job:", error);
            alert("Failed to post job.");
        } else {
            setNewJob({ title: '', department: '' });
            setIsJobModalOpen(false);
            fetchJobs(); // Refresh jobs list
        }
    };

    const handleDeleteJob = async (id: string) => {
        if (!confirm('Are you sure you want to delete this job posting?')) return;
        const { error } = await supabase.from('job_postings').delete().eq('id', id);
        if (error) {
            console.error("Error deleting job:", error);
            alert("Failed to delete job.");
        } else {
            fetchJobs();
        }
    };

    const handleAddCandidate = () => {
        if (!newCandidate.name || !newCandidate.role) return;
        const id = Math.random().toString(36).substring(7);
        setCandidates(prev => [...prev, { ...newCandidate, id }]);
        setNewCandidate({ name: '', role: '', status: 'Applied' });
        setIsCandidateModalOpen(false);
    };

    return (
        <div className="bg-[#f3f2ef] min-h-screen text-gray-900 font-sans p-6">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-800">
                        <BriefcaseIcon className="text-[#0a66c2]" /> Recruitment Pipeline
                    </h1>
                    <button onClick={() => setIsJobModalOpen(true)} className="bg-[#0a66c2] text-white px-6 py-2 rounded-full font-bold hover:bg-[#004182] shadow-sm flex items-center gap-2">
                        <PlusIcon /> Post Job
                    </button>
                </div>

                {jobs.length > 0 && (
                    <div className="mb-6 flex gap-4 overflow-x-auto">
                        {jobs.map(job => (
                            <div key={job.id} className="bg-white border border-gray-200 px-4 py-3 rounded-lg shadow-sm flex-shrink-0 min-w-[200px] flex justify-between items-start group">
                                <div>
                                    <h3 className="font-bold text-gray-800 text-sm">{job.title}</h3>
                                    <p className="text-xs text-gray-500">{job.department} • Active</p>
                                </div>
                                <button 
                                    onClick={() => handleDeleteJob(job.id)} 
                                    className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
                                    title="Delete Job"
                                >
                                    <TrashIcon />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="flex gap-6 overflow-x-auto pb-4">
                    {statuses.map(status => (
                        <div key={status} className="flex-1 min-w-[280px] bg-gray-100 rounded-xl p-4 border border-gray-200 flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-gray-700 flex items-center gap-2">
                                    {status}
                                    <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full text-xs">
                                        {candidates.filter(c => c.status === status).length}
                                    </span>
                                </h3>
                                <button 
                                    onClick={() => {
                                        setNewCandidate({ ...newCandidate, status });
                                        setIsCandidateModalOpen(true);
                                    }}
                                    className="text-gray-500 hover:text-[#0a66c2]"
                                    title={`Add Candidate to ${status}`}
                                >
                                    <PlusIcon />
                                </button>
                            </div>
                            
                            <div className="space-y-3 flex-1">
                                {candidates.filter(c => c.status === status).map(candidate => (
                                    <div key={candidate.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition">
                                        <div className="flex justify-between items-start">
                                            <div className="flex gap-3">
                                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                                                    <UserIcon className="text-blue-600 w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-sm text-[#000000e6]">{candidate.name}</h4>
                                                    <p className="text-xs text-gray-500">{candidate.role}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between gap-2">
                                            <select 
                                                value={candidate.status}
                                                onChange={(e) => moveCandidate(candidate.id, e.target.value as CandidateStatus)}
                                                className="text-xs border rounded p-1 flex-1 bg-gray-50"
                                            >
                                                {statuses.map(s => <option key={s} value={s}>Move to {s}</option>)}
                                            </select>
                                            <button 
                                                onClick={() => setCandidates(prev => prev.filter(c => c.id !== candidate.id))}
                                                className="text-red-500 hover:bg-red-50 p-1 rounded"
                                            >
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {candidates.filter(c => c.status === status).length === 0 && (
                                    <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 text-sm">
                                        Drag or move candidates here
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {isJobModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                        <h2 className="text-xl font-bold mb-4">Post a New Job</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                                <input type="text" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-[#0a66c2] outline-none" placeholder="e.g. Senior Developer" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                                <input type="text" value={newJob.department} onChange={e => setNewJob({...newJob, department: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-[#0a66c2] outline-none" placeholder="e.g. Engineering" />
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button onClick={() => setIsJobModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">Cancel</button>
                            <button onClick={handlePostJob} className="bg-[#0a66c2] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#004182]">Post Job</button>
                        </div>
                    </div>
                </div>
            )}

            {isCandidateModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
                        <h2 className="text-xl font-bold mb-4">Add Candidate ({newCandidate.status})</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Candidate Name</label>
                                <input type="text" value={newCandidate.name} onChange={e => setNewCandidate({...newCandidate, name: e.target.value})} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-[#0a66c2] outline-none" placeholder="e.g. Alex Johnson" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Applying For (Role)</label>
                                <select 
                                    value={newCandidate.role} 
                                    onChange={e => setNewCandidate({...newCandidate, role: e.target.value})} 
                                    className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-[#0a66c2] outline-none bg-white"
                                >
                                    <option value="" disabled>Select a Job...</option>
                                    {jobs.map(job => (
                                        <option key={job.id} value={job.title}>{job.title}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button onClick={() => setIsCandidateModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg">Cancel</button>
                            <button onClick={handleAddCandidate} className="bg-[#0a66c2] text-white px-6 py-2 rounded-lg font-bold hover:bg-[#004182]">Add Candidate</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Recruitment;
