import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Submissions from './Submissions';
import GSTManagement from './GST/GSTManagement';
import AdmissionFinalization from './AdmissionFinalization';
import Analysis from './Analysis';

const AdminPanel = () => {
    const [activeTab, setActiveTab] = useState(() => {
        return localStorage.getItem('admin_active_tab') || 'departments';
    });

    useEffect(() => {
        localStorage.setItem('admin_active_tab', activeTab);
    }, [activeTab]);

    const [departments, setDepartments] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [editGstCode, setEditGstCode] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paymentSettings, setPaymentSettings] = useState({ admission_is_live: false, association_is_live: false });
    const editFormRef = useRef(null);
    
    const [formData, setFormData] = useState({
        dept_name: '',
        gst_code: '',
        faculty: '',
        admission_fee: {
            payable_now: 0,
            total: 0,
            breakdown: {
                university: 0,
                syllabus: 0,
                faculty: 0,
                hall: 0,
                misc: 0
            }
        },
        association_fee: {
            amount: 0
        },
        association_ssl: {
            storeID: '',
            passwordPreview: ''
        },
        association_ssl_pass: '' // Write-only field
    });

    const navigate = useNavigate();

    useEffect(() => {
        const verifySession = async () => {
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/verify-session`, {
                    credentials: 'include'
                });
                if (response.ok) {
                    fetchDepartments();
                    fetchPaymentSettings();
                    setLoading(false);
                } else {
                    navigate('/login');
                }
            } catch (err) {
                navigate('/login');
            }
        };
        verifySession();
    }, [navigate]);

    const fetchDepartments = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/department-configs`, {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setDepartments(data);
            }
        } catch (err) {
            console.error('Error fetching departments:', err);
            setDepartments([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchPaymentSettings = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/payment-settings`, {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setPaymentSettings({
                    admission_is_live: data.admission_is_live,
                    association_is_live: data.association_is_live,
                    submissions_stopped: data.submissions_stopped || false
                });
            }
        } catch (err) {
            console.error('Error fetching payment settings:', err);
        }
    };

    const togglePaymentSetting = async (type) => {
        let updated;
        if (type === 'admission') {
            updated = { ...paymentSettings, admission_is_live: !paymentSettings.admission_is_live };
        } else if (type === 'association') {
            updated = { ...paymentSettings, association_is_live: !paymentSettings.association_is_live };
        } else if (type === 'submissions_status') {
            updated = { ...paymentSettings, submissions_stopped: !paymentSettings.submissions_stopped };
        }

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/payment-settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updated),
                credentials: 'include'
            });
            if (response.ok) {
                setPaymentSettings(updated);
            }
        } catch (err) {
            console.error('Error updating payment settings:', err);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.startsWith('breakdown.')) {
            const field = name.split('.')[1];
            setFormData(prev => ({
                ...prev,
                admission_fee: {
                    ...prev.admission_fee,
                    breakdown: {
                        ...prev.admission_fee.breakdown,
                        [field]: parseFloat(value) || 0
                    }
                }
            }));
        } else if (name === 'association_amount') {
            setFormData(prev => ({
                ...prev,
                association_fee: { ...prev.association_fee, amount: parseFloat(value) || 0 }
            }));
        } else if (name === 'storeID') {
            setFormData(prev => ({
                ...prev,
                association_ssl: { ...prev.association_ssl, storeID: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    // Auto-calculate payable now
    useEffect(() => {
        const b = formData.admission_fee.breakdown;
        const totalAmount = Object.values(b).reduce((acc, curr) => acc + curr, 0);
        const payableNow = Math.max(0, totalAmount - 5000); // GST Credit
        
        setFormData(prev => ({
            ...prev,
            admission_fee: {
                ...prev.admission_fee,
                total: totalAmount,
                payable_now: payableNow
            }
        }));
    }, [formData.admission_fee.breakdown]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Re-structure association_ssl back into association_fee.ssl for the PATCH request if needed
            const submissionPayload = {
                ...formData,
                association_fee: {
                    ...formData.association_fee,
                    ssl: {
                        storeID: formData.association_ssl.storeID
                    }
                }
            };
            delete submissionPayload.association_ssl;

            const response = await fetch(`${import.meta.env.VITE_API_URL}/department-configs/${editGstCode}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(submissionPayload),
                credentials: 'include'
            });
            if (response.ok) {
                fetchDepartments();
                setIsEditing(false);
                setEditGstCode(null);
                resetForm();
                alert('Configuration updated successfully!');
            }
        } catch (err) {
            console.error('Error saving config:', err);
        }
    };

    const resetForm = () => {
        setFormData({
            dept_name: '', gst_code: '', faculty: '',
            admission_fee: { payable_now: 0, total: 0, breakdown: { university: 0, syllabus: 0, faculty: 0, hall: 0, misc: 0 } },
            association_fee: { amount: 0 },
            association_ssl: { storeID: '', passwordPreview: '' },
            association_ssl_pass: ''
        });
    };

    const handleEdit = (dept) => {
        setIsEditing(true);
        setEditGstCode(dept.gst_code);
        setFormData({
            dept_name: dept.dept_name,
            gst_code: dept.gst_code,
            faculty: dept.faculty,
            admission_fee: dept.admission_fee || { total: 0, breakdown: { university: 0, syllabus: 0, faculty: 0, hall: 0, misc: 0 } },
            association_fee: dept.association_fee || { amount: 0 },
            association_ssl: dept.association_ssl || { storeID: '', passwordPreview: '' },
            association_ssl_pass: ''
        });
        setTimeout(() => {
            editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
    };

    const handleLogout = async () => {
        await fetch(`${import.meta.env.VITE_API_URL}/logout`, { method: 'POST', credentials: 'include' });
        navigate('/login');
    };

    if (loading) return <div className="p-8 text-center font-bold">Verifying admin session...</div>;

    return (
        <div className="p-4 max-w-[98%] mx-auto">
            {/* Sticky Header Wrapper */}
            <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md pt-2 pb-1 -mx-4 px-4 border-b border-gray-100 mb-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">PUST Admission Admin</h1>
                        <p className="text-gray-500 mt-1">Manage 21 Authentic Departments & Fees</p>
                    </div>
                    <button 
                        onClick={handleLogout}
                        className="bg-red-600 text-white px-6 py-2 rounded shadow hover:bg-red-700 transition-colors"
                    >
                        Logout
                    </button>
                </div>

                <div className="flex overflow-x-auto gap-2">
                    <button
                        className={`px-8 py-3 font-semibold transition-colors whitespace-nowrap ${activeTab === 'departments' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('departments')}
                    >
                        Manage Departments
                    </button>
                    <button
                        className={`px-8 py-3 font-semibold transition-colors whitespace-nowrap ${activeTab === 'submissions' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('submissions')}
                    >
                        View Submissions
                    </button>
                    <button
                        className={`px-8 py-3 font-semibold transition-colors whitespace-nowrap ${activeTab === 'gst' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('gst')}
                    >
                        GST Management
                    </button>
                    <button
                        className={`px-8 py-3 font-semibold transition-colors whitespace-nowrap ${activeTab === 'admission' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('admission')}
                    >
                        Admission Finalization
                    </button>
                    <button
                        className={`px-8 py-3 font-semibold transition-colors whitespace-nowrap ${activeTab === 'analysis' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('analysis')}
                    >
                        Analysis Dashboard
                    </button>
                </div>
            </div>

            {activeTab === 'departments' && (
                <>
                    {/* Global Payment Mode Settings Card */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">Global Portal & Gateway Settings</h2>
                            <p className="text-sm text-gray-500 mt-1">Manage gateway modes and control student submission portal status.</p>
                        </div>
                        <div className="flex flex-wrap gap-4">
                            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 rounded-lg border border-gray-200">
                                <span className="text-sm font-bold text-gray-700">Admission Fee:</span>
                                <button
                                    onClick={() => togglePaymentSetting('admission')}
                                    className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all duration-200 ${
                                        paymentSettings.admission_is_live 
                                            ? 'bg-green-600 text-white shadow-md shadow-green-100' 
                                            : 'bg-amber-500 text-white shadow-md shadow-amber-100'
                                    }`}
                                >
                                    {paymentSettings.admission_is_live ? 'Live' : 'Sandbox'}
                                </button>
                            </div>
                            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 rounded-lg border border-gray-200">
                                <span className="text-sm font-bold text-gray-700">Association Fee:</span>
                                <button
                                    onClick={() => togglePaymentSetting('association')}
                                    className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all duration-200 ${
                                        paymentSettings.association_is_live 
                                            ? 'bg-green-600 text-white shadow-md shadow-green-100' 
                                            : 'bg-amber-500 text-white shadow-md shadow-amber-100'
                                    }`}
                                >
                                    {paymentSettings.association_is_live ? 'Live' : 'Sandbox'}
                                </button>
                            </div>
                            <div className="flex items-center gap-3 bg-gray-50 px-4 py-2.5 rounded-lg border border-gray-200">
                                <span className="text-sm font-bold text-gray-700">Portal Submissions:</span>
                                <button
                                    onClick={() => togglePaymentSetting('submissions_status')}
                                    className={`px-3 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all duration-200 ${
                                        paymentSettings.submissions_stopped 
                                            ? 'bg-red-600 text-white shadow-md shadow-red-100' 
                                            : 'bg-green-600 text-white shadow-md shadow-green-100'
                                    }`}
                                >
                                    {paymentSettings.submissions_stopped ? '⏹️ Stopped' : '▶️ Active'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {isEditing && (
                        <div ref={editFormRef} className="bg-white p-8 rounded-lg shadow-xl mb-8 border-t-4 border-blue-600 animate-in fade-in slide-in-from-top-4 duration-300">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-gray-800">
                                    Configure: <span className="text-blue-600">{formData.dept_name}</span>
                                </h2>
                                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-bold">
                                    GST Code: {formData.gst_code}
                                </span>
                            </div>
                            
                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    
                                    {/* Section 1: Admission Breakdown */}
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <h3 className="font-bold text-lg mb-4 text-gray-700 flex items-center gap-2">
                                            <span className="w-2 h-6 bg-blue-500 rounded"></span>
                                            Admission Fee Breakdown
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">University Fee</label>
                                                <input type="number" name="breakdown.university" value={formData.admission_fee.breakdown.university} onChange={handleInputChange} className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Syllabus & Research</label>
                                                <input type="number" name="breakdown.syllabus" value={formData.admission_fee.breakdown.syllabus} onChange={handleInputChange} className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Faculty Fee</label>
                                                    <input type="number" name="breakdown.faculty" value={formData.admission_fee.breakdown.faculty} onChange={handleInputChange} className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hall Dev.</label>
                                                    <input type="number" name="breakdown.hall" value={formData.admission_fee.breakdown.hall} onChange={handleInputChange} className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Misc Fee</label>
                                                <input type="number" name="breakdown.misc" value={formData.admission_fee.breakdown.misc} onChange={handleInputChange} className="w-full px-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
                                            </div>
                                            
                                            <div className="pt-4 border-t border-gray-300">
                                                <div className="flex justify-between text-sm font-bold text-gray-600 mb-1">
                                                    <span>Total Breakdown:</span>
                                                    <span>৳{formData.admission_fee.total}</span>
                                                </div>
                                                <div className="flex justify-between text-lg font-black text-blue-700">
                                                    <span>Payable Now (Less 5k):</span>
                                                    <span>৳{formData.admission_fee.payable_now}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section 2: Association Settings */}
                                    <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
                                        <h3 className="font-bold text-lg mb-4 text-blue-800 flex items-center gap-2">
                                            <span className="w-2 h-6 bg-blue-600 rounded"></span>
                                            Association Fee & SSL
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-bold text-blue-600 uppercase mb-1">Association Amount (৳)</label>
                                                <input type="number" name="association_amount" value={formData.association_fee.amount} onChange={handleInputChange} className="w-full px-4 py-2 border-2 border-blue-200 rounded focus:ring-2 focus:ring-blue-500 outline-none font-bold text-lg"/>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-blue-600 uppercase mb-1">SSL Store ID</label>
                                                <input type="text" name="storeID" value={formData.association_ssl.storeID || ''} onChange={handleInputChange} placeholder="Enter Full SSL Store ID" className="w-full px-4 py-2 border-2 border-blue-200 rounded focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"/>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-blue-600 uppercase mb-1">SSL Store Password</label>
                                                <div className="space-y-2">
                                                    <input 
                                                        type="password" 
                                                        name="association_ssl_pass" 
                                                        value={formData.association_ssl_pass} 
                                                        onChange={handleInputChange} 
                                                        placeholder="Enter New Password (Write-Only)"
                                                        className="w-full px-4 py-2 border-2 border-blue-200 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                                    />
                                                    <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border border-blue-100 shadow-sm">
                                                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-wider">Current:</span>
                                                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${formData.association_ssl.passwordPreview === 'Not Configured' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600 font-mono'}`}>
                                                            {formData.association_ssl.passwordPreview || 'Not Configured'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section 3: Summary & Actions */}
                                    <div className="flex flex-col justify-end gap-4 pb-2">
                                        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-sm text-yellow-800 italic">
                                            ⚠️ Changing these values will immediately affect all new student payments for this department. Double check the SSL Store ID before saving.
                                        </div>
                                        <button type="submit" className="bg-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg uppercase text-lg transform hover:-translate-y-1">
                                            Apply Changes
                                        </button>
                                        <button type="button" onClick={() => { setIsEditing(false); setEditGstCode(null); resetForm(); }}
                                            className="bg-gray-400 text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-500 transition-colors uppercase"
                                        >
                                            Discard & Cancel
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                        <table className="w-full text-left text-sm min-w-max">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-3 py-2 text-xs font-bold text-gray-400 uppercase w-12">GST</th>
                                    <th className="px-3 py-2 text-xs font-bold text-gray-400 uppercase">Department Name</th>
                                    <th className="px-3 py-2 text-xs font-bold text-gray-400 uppercase">Faculty</th>
                                    <th className="px-3 py-2 text-xs font-bold text-gray-400 uppercase whitespace-nowrap">Admission Fee</th>
                                    <th className="px-3 py-2 text-xs font-bold text-gray-400 uppercase whitespace-nowrap">Association Fee</th>
                                    <th className="px-3 py-2 text-xs font-bold text-gray-400 uppercase">SSL ID</th>
                                    <th className="px-3 py-2 text-xs font-bold text-gray-400 uppercase text-center w-24">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {departments.map((dept) => (
                                    <tr key={dept.gst_code} className={`hover:bg-blue-50 transition-colors ${editGstCode === dept.gst_code ? 'bg-blue-50' : ''}`}>
                                        <td className="px-3 py-1.5 font-mono font-bold text-gray-500">{dept.gst_code}</td>
                                        <td className="px-3 py-1.5 whitespace-nowrap">
                                            <div className="font-bold text-gray-800 leading-tight">{dept.dept_name}</div>
                                        </td>
                                        <td className="px-3 py-1.5 text-[11px] text-gray-500 italic leading-tight">{dept.faculty}</td>
                                        <td className="px-3 py-1.5 whitespace-nowrap">
                                            <div className="font-bold text-blue-600">৳{dept.admission_fee?.payable_now}</div>
                                            <div className="text-[10px] text-gray-400">Total: ৳{dept.admission_fee?.total}</div>
                                        </td>
                                        <td className="px-3 py-1.5 font-bold text-gray-700 whitespace-nowrap">৳{dept.association_fee?.amount || 0}</td>
                                        <td className="px-3 py-1.5 whitespace-nowrap">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${dept.association_ssl?.storeID ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                                                {dept.association_ssl?.storeID || 'MISSING'}
                                            </span>
                                        </td>
                                        <td className="px-3 py-1.5 text-center">
                                            <button 
                                                onClick={() => handleEdit(dept)} 
                                                className="bg-gray-100 hover:bg-blue-600 hover:text-white text-blue-600 px-3 py-1 rounded font-bold transition-all text-xs shadow-sm"
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            
            {activeTab === 'submissions' && <Submissions />}
            {activeTab === 'gst' && <GSTManagement />}
            {activeTab === 'admission' && <AdmissionFinalization />}
            {activeTab === 'analysis' && <Analysis />}
        </div>
    );
};

export default AdminPanel;
