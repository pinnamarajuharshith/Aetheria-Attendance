import React, { useState, useEffect } from 'react';

export const PayslipDesigner: React.FC = () => {
    const [headerText, setHeaderText] = useState('');
    const [footerText, setFooterText] = useState('');
    const [primaryColor, setPrimaryColor] = useState('#004F8F');
    const [logoUrl, setLogoUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchTemplate();
    }, []);

    const fetchTemplate = async () => {
        try {
            const { supabase } = await import('../supabaseClient');
            const { data } = await supabase.from('system_settings').select('*').eq('key', 'payslip_template');
            if (data && data.length > 0 && data[0].value) {
                const parsed = typeof data[0].value === 'string' ? JSON.parse(data[0].value) : data[0].value;
                setHeaderText(parsed.header_text || '');
                setFooterText(parsed.footer_text || '');
                setPrimaryColor(parsed.primary_color || '#004F8F');
                setLogoUrl(parsed.logo_url || '');
            }
        } catch (err) {
            console.error('Failed to load template:', err);
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const { supabase } = await import('../supabaseClient');
            const payload = {
                header_text: headerText,
                footer_text: footerText,
                primary_color: primaryColor,
                logo_url: logoUrl
            };
            
            const { data: existing } = await supabase.from('system_settings').select('*').eq('key', 'payslip_template');
            
            let res;
            if (existing && existing.length > 0) {
                res = await supabase.from('system_settings').update({ value: payload, updated_at: new Date().toISOString() }).eq('key', 'payslip_template');
            } else {
                res = await supabase.from('system_settings').insert([{ key: 'payslip_template', value: payload, updated_at: new Date().toISOString() }]);
            }

            if (!res.error) {
                setMessage({ text: 'Payslip template saved successfully!', type: 'success' });
            } else {
                setMessage({ text: 'Failed to save template: ' + res.error.message, type: 'error' });
            }
        } catch (err) {
            console.error(err);
            setMessage({ text: 'Network error.', type: 'error' });
        }
        setLoading(false);
        setTimeout(() => setMessage(null), 3000);
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 animate-fade-in">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Dynamic Payslip Creator</h3>
            
            {message && (
                <div className={`p-4 rounded-lg mb-6 text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message.text}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Editor */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company / Header Text</label>
                        <input
                            type="text"
                            value={headerText}
                            onChange={(e) => setHeaderText(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-brand-primary dark:bg-gray-700 dark:text-white"
                            placeholder="e.g. Aetheria Technologies"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primary Color (Hex)</label>
                        <div className="flex gap-4 items-center">
                            <input
                                type="color"
                                value={primaryColor}
                                onChange={(e) => setPrimaryColor(e.target.value)}
                                className="w-12 h-12 rounded cursor-pointer border-0 p-0"
                            />
                            <input
                                type="text"
                                value={primaryColor}
                                onChange={(e) => setPrimaryColor(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-brand-primary dark:bg-gray-700 dark:text-white"
                                placeholder="#004F8F"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Footer Text</label>
                        <input
                            type="text"
                            value={footerText}
                            onChange={(e) => setFooterText(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-brand-primary dark:bg-gray-700 dark:text-white"
                            placeholder="e.g. This is a computer generated document."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company Logo URL (Optional)</label>
                        <input
                            type="text"
                            value={logoUrl}
                            onChange={(e) => setLogoUrl(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-brand-primary dark:bg-gray-700 dark:text-white"
                            placeholder="https://example.com/logo.png"
                        />
                    </div>
                </div>

                {/* Live Preview */}
                <div>
                    <h4 className="text-sm font-medium text-gray-500 mb-4 uppercase tracking-wider">Live Preview</h4>
                    <div className="border border-gray-200 shadow-md rounded bg-white overflow-hidden aspect-[1/1.4] relative flex flex-col pointer-events-none select-none">
                        <div className="h-24 w-full flex items-center justify-center p-6 text-white" style={{ backgroundColor: primaryColor }}>
                            {logoUrl && <img src={logoUrl} alt="Logo" className="h-10 absolute left-6 object-contain" />}
                            <h2 className="text-xl font-bold tracking-wider">{headerText || 'COMPANY NAME'}</h2>
                        </div>
                        <div className="p-8 flex-1">
                            <div className="h-4 w-1/3 bg-gray-200 rounded mb-2"></div>
                            <div className="h-4 w-1/4 bg-gray-100 rounded mb-8"></div>
                            
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-white" style={{ backgroundColor: primaryColor }}>
                                        <th className="text-left p-2">Description</th>
                                        <th className="text-right p-2">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-b"><td className="p-2">Base Salary</td><td className="text-right p-2">$4,000.00</td></tr>
                                    <tr className="border-b"><td className="p-2">Bonus</td><td className="text-right p-2">$200.00</td></tr>
                                    <tr><td className="p-2">Tax Deduction</td><td className="text-right p-2">-$400.00</td></tr>
                                </tbody>
                                <tfoot>
                                    <tr className="font-bold text-white" style={{ backgroundColor: '#009600' }}>
                                        <td className="p-2">NET PAY</td>
                                        <td className="text-right p-2">$3,800.00</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                        <div className="p-4 text-center text-[10px] text-gray-400 border-t border-gray-100">
                            {footerText || 'This is a computer generated payslip and does not require a signature.'}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 flex justify-end pt-4 border-t border-gray-100">
                <button
                    onClick={handleSave}
                    disabled={loading}
                    className="px-6 py-2 text-white font-bold rounded hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: primaryColor }}
                >
                    {loading ? 'Saving...' : 'Save Template'}
                </button>
            </div>
        </div>
    );
};
