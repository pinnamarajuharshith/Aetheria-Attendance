import React, { useState, useEffect } from 'react';
import { DocumentIcon, UploadIcon, TrashIcon, DownloadIcon } from './Icons';

const ShareIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>);

interface Document {
    id: string;
    title: string;
    url: string;
    uploaded_by: string;
    created_at: string;
    size: number;
    type: string;
}

interface DocumentCenterProps {
    currentUser: any;
}

const DocumentCenter: React.FC<DocumentCenterProps> = ({ currentUser }) => {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            const res = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ table: 'documents', action: 'select' })
            });
            const json = await res.json();
            if (json.data) setDocuments(json.data.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        } catch (e) {
            console.error(e);
        }
    };

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        try {
            setUploading(true);
            if (!event.target.files || event.target.files.length === 0) {
                throw new Error('You must select a file to upload.');
            }

            const file = event.target.files[0];
            const formData = new FormData();
            formData.append('file', file);

            // Upload physically to server
            const uploadRes = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });

            if (!uploadRes.ok) {
                throw new Error('Failed to upload to server');
            }

            const { url, filename } = await uploadRes.json();

            // Store metadata via local API
            const insertRes = await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    table: 'documents',
                    action: 'insert',
                    insertData: {
                        title: filename,
                        url: url,
                        uploaded_by: currentUser.email,
                        size: file.size,
                        type: file.type
                    }
                })
            });
            
            if (!insertRes.ok) throw new Error('Failed to insert document metadata');

            fetchDocuments();
            alert('Document uploaded successfully!');
        } catch (error: any) {
            alert('Error uploading document: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Delete this document?')) return;
        try {
            await fetch('/api/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ table: 'documents', action: 'delete', filters: [{ column: 'id', operator: 'eq', value: id }] })
            });
            fetchDocuments();
        } catch (e) {
            console.error(e);
        }
    };

    const handleShare = async (doc: Document) => {
        const baseUrl = window.location.hostname === 'localhost' ? 'https://company.aetheriatechnologies.com' : window.location.origin;
        const fullUrl = baseUrl + doc.url;
        if (navigator.share) {
            try { await navigator.share({ title: doc.title, text: 'Check out this document', url: fullUrl }); } catch(e) {}
        } else {
            navigator.clipboard.writeText(fullUrl);
            alert('Link copied to clipboard!');
        }
    };

    return (
        <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <DocumentIcon /> Document Repository
                </h1>
                <div className="relative">
                    <input
                        type="file"
                        id="file-upload"
                        className="hidden"
                        onChange={handleFileUpload}
                        disabled={uploading}
                    />
                    <label
                        htmlFor="file-upload"
                        className={`flex items-center gap-2 bg-[#004F8F] text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-800 transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <UploadIcon />
                        {uploading ? 'Uploading...' : 'Upload Document'}
                    </label>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto">
                {documents.length === 0 ? (
                    <div className="col-span-full text-center text-gray-400 py-12">
                        No documents found. Upload one to get started.
                    </div>
                ) : (
                    documents.map(doc => (
                        <div key={doc.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow group relative">
                            <div className="flex items-start justify-between mb-2">
                                <div className="p-2 bg-blue-50 rounded-lg text-[#004F8F]">
                                    <DocumentIcon />
                                </div>
                                {['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role) && (
                                    <button
                                        onClick={() => handleDelete(doc.id, doc.url)}
                                        className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <TrashIcon />
                                    </button>
                                )}
                            </div>
                            <h3 className="font-medium text-gray-800 truncate mb-1" title={doc.title}>{doc.title}</h3>
                            <div className="flex justify-between items-end">
                                <div className="text-xs text-gray-500">
                                    <p>{(doc.size / 1024).toFixed(1)} KB</p>
                                    <p>{new Date(doc.created_at).toLocaleDateString()}</p>
                                </div>
                                <a
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#004F8F] hover:bg-blue-50 p-1.5 rounded-lg transition-colors"
                                    download
                                >
                                    <DownloadIcon />
                                </a>
                                <button onClick={() => handleShare(doc)} className="text-gray-500 hover:bg-gray-100 p-1.5 rounded-lg transition-colors ml-2" title="Share">
                                    <ShareIcon />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default DocumentCenter;
