import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import { Building2, Plus, Copy, CheckCircle2, XCircle, Power, KeyRound, Clock } from 'lucide-react'

interface CompanyKey {
    id: string
    key: string
    company_name: string
    is_active: boolean
    created_at: string
    expires_at: string | null
}

import type { Session } from '@supabase/supabase-js'

export default function Dashboard({ session }: { session: Session | null }) {
    const [keys, setKeys] = useState<CompanyKey[]>([])
    const [loading, setLoading] = useState(true)
    const [showNewKeyModal, setShowNewKeyModal] = useState(false)
    const [newCompanyName, setNewCompanyName] = useState('')
    const [expiryMonths, setExpiryMonths] = useState('12')

    // To avoid unneeded state for copied
    const [copiedKey, setCopiedKey] = useState<string | null>(null)

    useEffect(() => {
        fetchKeys()
    }, [])

    const fetchKeys = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('company_keys')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching keys:', error)
        } else {
            setKeys(data || [])
        }
        setLoading(false)
    }

    const handleGenerateKey = async (e: React.FormEvent) => {
        e.preventDefault()

        // Generate a secure random string consisting of uppercase letters and numbers
        const newKeyString = Math.random().toString(36).substring(2, 10).toUpperCase() +
            '-' +
            Math.random().toString(36).substring(2, 6).toUpperCase()

        const expiresAt = new Date()
        expiresAt.setMonth(expiresAt.getMonth() + parseInt(expiryMonths))

        const { data, error } = await supabase
            .from('company_keys')
            .insert([
                {
                    key: newKeyString,
                    company_name: newCompanyName,
                    is_active: true,
                    expires_at: expiresAt.toISOString()
                }
            ])
            .select()

        if (error) {
            console.error('Error generating key:', error)
            alert('Failed to generate key. Check console.')
            return
        }

        if (data) {
            setKeys([data[0], ...keys])
            setShowNewKeyModal(false)
            setNewCompanyName('')
        }
    }

    const toggleKeyStatus = async (id: string, currentStatus: boolean) => {
        const { error } = await supabase
            .from('company_keys')
            .update({ is_active: !currentStatus })
            .eq('id', id)

        if (error) {
            console.error('Error toggling key status:', error)
            alert('Failed to update status.')
        } else {
            setKeys(keys.map(k => k.id === id ? { ...k, is_active: !currentStatus } : k))
        }
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
        setCopiedKey(text)
        setTimeout(() => setCopiedKey(null), 2000)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">License Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Generate and monitor subscription keys for client companies.</p>
                </div>

                <button
                    onClick={() => setShowNewKeyModal(true)}
                    className="bg-brand-primary text-white px-5 py-2.5 rounded-xl font-medium hover:bg-brand-dark transition-all flex items-center gap-2 shadow-sm"
                >
                    <Plus className="w-5 h-5" />
                    Generate New Key
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {keys.map((k) => {
                        const isExpired = k.expires_at ? new Date(k.expires_at) < new Date() : false;

                        return (
                            <div key={k.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                                <div className={`h-2 border-t mt-[-2px] ${k.is_active && !isExpired ? 'bg-green-500' : 'bg-red-500'}`} />
                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-blue-50 text-brand-primary flex items-center justify-center">
                                                <Building2 className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 leading-tight">{k.company_name}</h3>
                                                <span className={`inline-flex items-center gap-1 mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${k.is_active && !isExpired
                                                    ? 'bg-green-100 text-green-700'
                                                    : isExpired
                                                        ? 'bg-orange-100 text-orange-700'
                                                        : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {k.is_active && !isExpired && <CheckCircle2 className="w-3 h-3" />}
                                                    {!k.is_active && <XCircle className="w-3 h-3" />}
                                                    {isExpired && k.is_active && <Clock className="w-3 h-3" />}
                                                    {isExpired ? 'Expired' : k.is_active ? 'Active' : 'Disabled'}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => toggleKeyStatus(k.id, k.is_active)}
                                            className={`p-2 rounded-lg transition-colors ${k.is_active
                                                ? 'text-red-500 hover:bg-red-50 bg-white'
                                                : 'text-green-600 hover:bg-green-50 bg-white'
                                                }`}
                                            title={k.is_active ? "Revoke Access" : "Restore Access"}
                                        >
                                            <Power className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">License Key</span>
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <code className="text-sm font-mono font-bold text-gray-800 break-all bg-white px-2 py-1 flex-1 rounded text-center border shadow-sm">
                                                {k.key}
                                            </code>
                                            <button
                                                onClick={() => copyToClipboard(k.key)}
                                                className="p-1.5 text-gray-400 hover:text-brand-primary hover:bg-blue-50 rounded transition-colors flex-shrink-0"
                                                title="Copy to clipboard"
                                            >
                                                {copiedKey === k.key ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between text-xs text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <KeyRound className="w-3.5 h-3.5" />
                                            Created: {new Date(k.created_at).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            Expires: {k.expires_at ? new Date(k.expires_at).toLocaleDateString() : 'Never'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}

                    {keys.length === 0 && (
                        <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-gray-300">
                            <KeyRound className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <h3 className="text-lg font-medium text-gray-900">No license keys found</h3>
                            <p className="text-gray-500 mt-1 mb-4">You haven't generated any subscription keys yet.</p>
                            <button
                                onClick={() => setShowNewKeyModal(true)}
                                className="text-brand-primary font-medium hover:underline inline-flex items-center gap-1"
                            >
                                <Plus className="w-4 h-4" /> Create your first key
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Generating Modal */}
            {showNewKeyModal && (
                <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in slide-in-from-bottom-4">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900">Issue New License</h2>
                            <p className="text-sm text-gray-500 mt-1">Generate a secure company key for a new client.</p>
                        </div>

                        <form onSubmit={handleGenerateKey} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                <input
                                    type="text"
                                    required
                                    value={newCompanyName}
                                    onChange={e => setNewCompanyName(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none transition-shadow"
                                    placeholder="e.g. Acme Corp"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subscription Duration (Months)</label>
                                <select
                                    value={expiryMonths}
                                    onChange={e => setExpiryMonths(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary outline-none transition-shadow bg-white"
                                >
                                    <option value="1">1 Month (Trial)</option>
                                    <option value="6">6 Months</option>
                                    <option value="12">1 Year</option>
                                    <option value="24">2 Years</option>
                                    <option value="1200">Lifetime (100 Years)</option>
                                </select>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowNewKeyModal(false)}
                                    className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2.5 bg-brand-primary text-white font-medium rounded-xl hover:bg-brand-dark transition-colors shadow-sm"
                                >
                                    Generate Key
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
