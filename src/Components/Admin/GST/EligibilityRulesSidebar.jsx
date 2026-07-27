import React, { useState } from 'react';

const EligibilityRulesSidebar = ({ 
    rules, 
    expandedDept, 
    setExpandedDept, 
    modifiedRules, 
    handleRuleChange, 
    saveRule, 
    seedRules,
    setShowAlgorithmModal 
}) => {
    const [uploading, setUploading] = useState(false);

    const handleUploadGstCodes = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/upload-gst-codes`, {
                method: 'POST',
                // Remove manual Authorization header as we use httpOnly cookies
                credentials: 'include',
                body: formData
            });
            const data = await response.json();
            if (data.success) {
                alert(`Successfully updated ${data.updatedCount} department codes!`);
                // Use window.location.reload() or parent refresh if available
                window.location.reload();
            } else {
                alert(data.message || 'Upload failed');
            }
        } catch (error) {
            alert('Upload error. Check console.');
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    return (
        <div className="w-full lg:w-[400px] bg-gray-50/50 border-l border-gray-100 p-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-gray-800 uppercase text-xs tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    Eligibility Rules
                </h3>
                <div className="flex items-center gap-1">
                    {/* GST Code Upload Button */}
                    <label 
                        className={`p-1.5 cursor-pointer rounded-lg transition-all ${uploading ? 'bg-emerald-50 text-emerald-600 animate-pulse' : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'}`} 
                        title="Upload GST Dept Codes (Excel)"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                        </svg>
                        <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleUploadGstCodes} disabled={uploading} />
                    </label>

                    <button 
                        onClick={seedRules}
                        title="Reset Rules to Default"
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                        </svg>
                    </button>
                    <button 
                        onClick={() => setShowAlgorithmModal(true)} 
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="space-y-3">
                {rules.map((dept) => {
                    const isExpanded = expandedDept === dept.code;
                    const currentData = modifiedRules[dept.code] || dept;
                    const isModified = JSON.stringify(currentData) !== JSON.stringify(dept);
                    
                    return (
                        <div key={dept.code} className={`bg-white border rounded-xl shadow-sm transition-all duration-300 ${isExpanded ? 'ring-2 ring-blue-500/20 border-blue-500' : 'border-gray-100'}`}>
                            <div 
                                className="p-4 cursor-pointer hover:bg-gray-50 flex justify-between items-center" 
                                onClick={() => setExpandedDept(isExpanded ? null : dept.code)}
                            >
                                <div className="flex items-center min-w-0 flex-1">
                                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md mr-2">
                                        {dept.code}
                                    </span>
                                    {/* {dept.gst_code && (
                                        <span className="text-[10px] font-black text-white bg-emerald-500 px-2 py-0.5 rounded-md mr-3 shadow-sm shrink-0">
                                            GST: {dept.gst_code}
                                        </span>
                                    )} */}
                                    <span className="text-xs font-black text-gray-700 truncate tracking-tight uppercase">
                                        {dept.name}
                                    </span>
                                </div>
                                <svg 
                                    xmlns="http://www.w3.org/2000/svg" 
                                    className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-blue-500' : ''}`} 
                                    fill="none" 
                                    viewBox="0 0 24 24" 
                                    stroke="currentColor"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>

                            {isExpanded && (
                                <div className="px-4 pb-5 pt-0 space-y-5 animate-in fade-in slide-in-from-top-2">
                                    {/* GST Code Display in Detail */}
                                    {currentData.gst_code && (
                                        <div className="flex items-center justify-between bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                                            <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Active GST Code</span>
                                            <span className="text-xs font-black text-emerald-700">{currentData.gst_code}</span>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 gap-4 pt-4 border-t border-gray-50">
                                        <div className="space-y-1.5">
                                            <label className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Allowed Units</label>
                                            <div className="flex gap-2">
                                                {['A', 'B', 'C'].map(unit => (
                                                    <label key={unit} className="flex-1 flex items-center justify-center gap-2 cursor-pointer bg-white border border-gray-200 p-2 rounded-lg transition-all hover:bg-blue-600 hover:text-white group has-[:checked]:bg-blue-600 has-[:checked]:text-white shadow-sm border-gray-100">
                                                        <input 
                                                            type="checkbox" 
                                                            checked={(currentData.allowed_units || []).includes(unit)} 
                                                            onChange={() => {
                                                                const units = currentData.allowed_units || [];
                                                                const newUnits = units.includes(unit) ? units.filter(u => u !== unit) : [...units, unit];
                                                                handleRuleChange(dept.code, 'allowed_units', newUnits);
                                                            }} 
                                                            className="hidden" 
                                                        />
                                                        <span className="text-[10px] font-black">{unit}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-[9px] text-gray-400 font-black uppercase tracking-widest">HSC Math Required for Unit A</label>
                                            <select 
                                                value={currentData.must_have_math_if_unit_A || false} 
                                                onChange={(e) => handleRuleChange(dept.code, 'must_have_math_if_unit_A', e.target.value === 'true')} 
                                                className="w-full bg-gray-50/50 border border-gray-100 rounded-lg px-3 py-1.5 text-xs font-black text-gray-700 focus:bg-white focus:border-blue-500 outline-none transition-all cursor-pointer"
                                            >
                                                <option value="false">NO</option>
                                                <option value="true">YES</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-4">
                                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-200 pb-1.5">Min Subject % (Mandatory)</p>
                                        <div className="grid grid-cols-2 gap-3">
                                            {['MATH', 'BIO', 'ENG'].map(sub => (
                                                <div key={sub} className="space-y-1.5">
                                                    <label className="text-[8px] text-gray-400 font-black uppercase tracking-widest">{sub}</label>
                                                    <div className="relative">
                                                        <input 
                                                            type="number" 
                                                            step="1" 
                                                            value={currentData.min_subject_pct?.[sub] || 0} 
                                                            onChange={(e) => {
                                                                const pct = { ...(currentData.min_subject_pct || {}) };
                                                                const val = parseFloat(e.target.value);
                                                                if (val > 0) pct[sub] = val;
                                                                else delete pct[sub];
                                                                handleRuleChange(dept.code, 'min_subject_pct', pct);
                                                            }} 
                                                            className="w-full bg-white border border-gray-100 rounded-lg px-3 py-1.5 pr-6 text-xs font-black text-gray-700 focus:border-blue-500 outline-none transition-all" 
                                                        />
                                                        <span className="absolute right-2 top-1.5 text-[8px] text-gray-400 font-black">%</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100 space-y-4">
                                        <p className="text-[9px] font-black text-amber-500 uppercase tracking-[0.2em] border-b border-amber-100 pb-1.5 text-center">Min Subject % (OR Condition)</p>
                                        <div className="grid grid-cols-2 gap-3">
                                            {['MATH', 'BIO'].map(sub => (
                                                <div key={sub} className="space-y-1.5">
                                                    <label className="text-[8px] text-amber-500 font-black uppercase tracking-widest">{sub}</label>
                                                    <div className="relative">
                                                        <input 
                                                            type="number" 
                                                            step="1" 
                                                            value={currentData.min_subject_pct_any?.[sub] || 0} 
                                                            onChange={(e) => {
                                                                const pct = { ...(currentData.min_subject_pct_any || {}) };
                                                                const val = parseFloat(e.target.value);
                                                                if (val > 0) pct[sub] = val;
                                                                else delete pct[sub];
                                                                handleRuleChange(dept.code, 'min_subject_pct_any', pct);
                                                            }} 
                                                            className="w-full bg-white border border-amber-100 rounded-lg px-3 py-1.5 pr-6 text-xs font-black text-gray-700 focus:border-amber-500 outline-none transition-all" 
                                                        />
                                                        <span className="absolute right-2 top-1.5 text-[8px] text-gray-400 font-black">%</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 space-y-3">
                                        <p className="text-[9px] font-black text-blue-400 uppercase tracking-[0.2em] border-b border-blue-100 pb-1.5 text-center">Required Subject List</p>
                                        <div className="grid grid-cols-3 gap-2">
                                            {['PHY', 'CHEM', 'MATH', 'BIO', 'ENG', 'BAN'].map(sub => (
                                                <label key={sub} className="flex items-center justify-center gap-2 cursor-pointer bg-white border border-blue-100 p-1.5 rounded-lg transition-all hover:bg-blue-600 hover:text-white group has-[:checked]:bg-blue-600 has-[:checked]:text-white shadow-sm">
                                                    <input 
                                                        type="checkbox" 
                                                        checked={(currentData.required_subjects || []).includes(sub)} 
                                                        onChange={() => {
                                                            const subs = currentData.required_subjects || [];
                                                            const newSubs = subs.includes(sub) ? subs.filter(s => s !== sub) : [...subs, sub];
                                                            handleRuleChange(dept.code, 'required_subjects', newSubs);
                                                        }} 
                                                        className="hidden" 
                                                    />
                                                    <span className="text-[10px] font-black">{sub}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    {currentData.pharm_special && (
                                        <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100 space-y-4">
                                            <p className="text-[9px] font-black text-purple-400 uppercase tracking-[0.2em] border-b border-purple-100 pb-1.5 text-center">Pharmacy Special GPA</p>
                                            <div className="grid grid-cols-2 gap-3">
                                                {Object.entries(currentData.pharm_special).map(([key, val]) => (
                                                    <div key={key} className="space-y-1.5">
                                                        <label className="text-[8px] text-purple-400 font-black uppercase tracking-tight leading-none h-4 flex items-end">{key.replace('min_', '').replace(/_/g, ' ')}</label>
                                                        <input 
                                                            type="number" 
                                                            step="0.01" 
                                                            value={val} 
                                                            onChange={(e) => {
                                                                const special = { ...currentData.pharm_special, [key]: parseFloat(e.target.value) };
                                                                handleRuleChange(dept.code, 'pharm_special', special);
                                                            }} 
                                                            className="w-full bg-white border border-purple-100 rounded-lg px-2 py-1.5 text-[10px] font-black text-gray-700 focus:border-purple-500 outline-none transition-all" 
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <button 
                                        disabled={!isModified} 
                                        onClick={() => saveRule(dept.code)} 
                                        className={`w-full py-2.5 rounded-xl font-black uppercase text-[10px] tracking-[0.2em] transition-all shadow-lg ${isModified ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200' : 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none opacity-50'}`}
                                    >
                                        Apply Updates
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default EligibilityRulesSidebar;
