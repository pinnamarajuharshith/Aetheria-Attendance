import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { ArchiveIcon, PlusIcon, TrashIcon, UserIcon } from './Icons';
import GenericView, { FieldSchema } from './GenericView';

interface Asset {
    id: string;
    name: string;
    type: string;
    serial_number: string;
    assigned_to: string; // email of employee
    purchase_date: string;
    status: 'Available' | 'Assigned' | 'Maintenance' | 'Retired';
}

interface AssetManagerProps {
    currentUser: any;
    employees: any[];
}

const AssetManager: React.FC<AssetManagerProps> = ({ currentUser, employees }) => {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAssets();
    }, []);

    const fetchAssets = async () => {
        const { data } = await supabase.from('assets').select('*');
        if (data) setAssets(data);
        setLoading(false);
    };

    const assetSchema: FieldSchema[] = [
        { name: 'name', label: 'Asset Name', type: 'text' },
        { name: 'type', label: 'Type', type: 'select', options: ['Laptop', 'Mobile', 'Monitor', 'Furniture', 'Vehicle', 'Other'] },
        { name: 'serial_number', label: 'Serial Number', type: 'text' },
        { name: 'assigned_to', label: 'Assigned To', type: 'select', options: ['Unassigned', ...employees.map(e => e.email)] },
        { name: 'purchase_date', label: 'Purchase Date', type: 'date' },
        { name: 'status', label: 'Status', type: 'select', options: ['Available', 'Assigned', 'Maintenance', 'Retired'] },
    ];

    const handleSave = async (item: any) => {
        // If assigned_to is 'Unassigned', set it to null or empty string
        const payload = { ...item };
        if (payload.assigned_to === 'Unassigned') payload.assigned_to = null;

        if (payload.id && !payload.id.toString().startsWith('temp')) {
            await supabase.from('assets').update(payload).eq('id', payload.id);
        } else {
            const { id, ...rest } = payload;
            await supabase.from('assets').insert([rest]);
        }
        fetchAssets();
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Delete this asset?')) {
            await supabase.from('assets').delete().eq('id', id);
            fetchAssets();
        }
    };

    if (!['Super Admin', 'Master Admin', 'Admin', 'Company Admin'].includes(currentUser.role)) {
        // Employee View: Show assets assigned to them
        const myAssets = assets.filter(a => a.assigned_to === currentUser.email);
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                    <ArchiveIcon /> My Assets
                </h1>
                {myAssets.length === 0 ? (
                    <p className="text-gray-500">No assets assigned to you.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {myAssets.map(asset => (
                            <div key={asset.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-[#004F8F]">{asset.name}</h3>
                                    <span className={`text-xs px-2 py-1 rounded-full ${asset.status === 'Assigned' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {asset.status}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600">Serial: {asset.serial_number}</p>
                                <p className="text-sm text-gray-600">Type: {asset.type}</p>
                                <p className="text-xs text-gray-400 mt-2">Assigned on: {new Date().toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    // Admin View
    return (
        <GenericView
            title="Asset Management"
            data={assets.map(a => ({ ...a, assigned_to: a.assigned_to || 'Unassigned' }))}
            schema={assetSchema}
            onSave={handleSave}
            onDelete={handleDelete}
        />
    );
};

export default AssetManager;
