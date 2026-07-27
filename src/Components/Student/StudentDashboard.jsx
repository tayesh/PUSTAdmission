import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';

const PUST_DEPT_CODES = {
  "302": "01", "303": "02", "304": "03", "305": "04", "306": "05",
  "307": "06", "308": "07", "309": "08", "310": "09", "311": "10",
  "312": "11", "313": "12", "314": "13", "315": "14", "316": "15",
  "317": "16", "318": "17", "319": "18", "320": "19", "321": "20",
  "322": "21"
};

const StudentDashboard = () => {
    const [submission, setSubmission] = useState(null);
    const [paymentStatus, setPaymentStatus] = useState(null);
    const [feeConfig, setFeeConfig] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState({ type: null, loading: false });
    const navigate = useNavigate();

    useEffect(() => {
        const studentData = sessionStorage.getItem('studentData');
        const storedFeeConfig = sessionStorage.getItem('feeConfig');
        
        if (!studentData) {
            navigate('/student-login');
            return;
        }

        if (storedFeeConfig) {
            setFeeConfig(JSON.parse(storedFeeConfig));
        }

        const fetchStatus = async () => {
            try {
                const parsed = JSON.parse(studentData);
                const response = await fetch(`${import.meta.env.VITE_API_URL}/student-submission?roll=${parsed.admission_roll}&session=${parsed.session}`);
                
                if (response.ok) {
                    const data = await response.json();
                    setSubmission(data);
                    setPaymentStatus(data.paymentStatus);
                    // Update sessionStorage with the full finalized profile
                    sessionStorage.setItem('studentData', JSON.stringify(data));
                } else {
                    // Initial load/partial state
                    setSubmission(parsed);
                    setPaymentStatus({
                        registration: { status: 'unpaid' },
                        association: { status: 'unpaid' }
                    });
                }
            } catch (err) {
                console.error("Dashboard fetch error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchStatus();
    }, [navigate]);

    const handleSubsequentPayment = async (type) => {
        setActionLoading({ type, loading: true });
        try {
            const studentData = JSON.parse(sessionStorage.getItem('studentData'));
            const response = await fetch(`${import.meta.env.VITE_API_URL}/initiate-student-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    formData: submission,
                    session: studentData.session,
                    unit: studentData.unit,
                    paymentType: type
                })
            });
            const data = await response.json();
            if (data.url) window.location.href = data.url;
            else alert(data.message || 'Payment initiation failed');
        } catch (err) {
            alert('Connection error');
        } finally {
            setActionLoading({ type: null, loading: false });
        }
    };
    const handleSwitchToOnline = async () => {
        if (!window.confirm("Are you sure you want to change your payment method to Online Payment? Once switched, you will be able to pay immediately via SSLCommerz (Mobile Banking / Cards / Net Banking).")) {
            return;
        }
        setActionLoading({ type: 'switch_payment', loading: true });
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/student-switch-payment-to-online`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    admission_roll: submission.admission_roll
                })
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message || 'Switched to online payment successfully!');
                window.location.reload();
            } else {
                alert(data.message || 'Failed to switch payment method.');
            }
        } catch (err) {
            console.error(err);
            alert('Connection error');
        } finally {
            setActionLoading({ type: null, loading: false });
        }
    };

    const handleSwitchToOffline = async () => {
        if (!window.confirm("Are you sure you want to change your payment method back to Offline Payment? This will revert your registration and association fees to Bank/Offline payment mode.")) {
            return;
        }
        setActionLoading({ type: 'switch_payment_offline', loading: true });
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/student-switch-payment-to-offline`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    admission_roll: submission.admission_roll
                })
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message || 'Switched back to offline payment successfully!');
                window.location.reload();
            } else {
                alert(data.message || 'Failed to switch payment method.');
            }
        } catch (err) {
            console.error(err);
            alert('Connection error');
        } finally {
            setActionLoading({ type: null, loading: false });
        }
    };

    const handleDownload = async (action, endpoint) => {
        setActionLoading({ type: action, loading: true });
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/${endpoint}/${submission.admission_roll}?session=${submission.session}&unit=${submission.unit}`);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${action}_${submission.admission_roll}.pdf`;
            a.click();
        } catch (err) {
            alert('Download failed');
        } finally {
            setActionLoading({ type: null, loading: false });
        }
    };

    const [verifying, setVerifying] = useState(false);

    const handleVerifyPayment = async (transId) => {
        if (!transId) {
            alert("No transaction ID found to verify. If you paid but are not redirected, please contact the admission office.");
            return;
        }
        setVerifying(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/verify-student-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transId,
                    roll: submission.admission_roll,
                    session: submission.session
                })
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message || 'Payment verified successfully!');
                window.location.reload();
            } else {
                alert(data.message || 'Payment verification failed.');
            }
        } catch (err) {
            console.error('Error verifying payment:', err);
            alert('An error occurred during verification.');
        } finally {
            setVerifying(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-500 font-bold uppercase tracking-widest">Loading Dashboard...</p>
            </div>
        </div>
    );

    const isRegistrationPaid = paymentStatus?.registration?.status === 'Paid';
    const isAssociationPaid = paymentStatus?.association?.status === 'Paid';
    const isOffline = paymentStatus?.registration?.status === 'Offline';
    // isFullyPaid now means "admitted" for the sake of showing info/downloads
    const isAdmitted = isRegistrationPaid || isOffline;
    const isAssociationNeeded = submission?.associationFee > 0;
    const isAllDone = isAdmitted && (!isAssociationNeeded || isAssociationPaid || isOffline);
    const canDownloadForm = isOffline || isRegistrationPaid;
    const canDownloadReceipt = isRegistrationPaid;

    const getTierAmount = (deptCode) => {
        const code = String(deptCode || '').trim();
        const tier2Codes = ['305', '309', '311', '316', '319', '320', '321', '322'];
        const isTier2 = tier2Codes.includes(code);
        const hasPrimaryCredit = submission?.has_primary_credit !== false;
        if (!hasPrimaryCredit) {
            return isTier2 ? 16500 : 17000;
        }
        return isTier2 ? 11500 : 12000;
    };

    const getImageUrl = (url) => {
        if (!url) return "https://via.placeholder.com/150";
        if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) return url;
        return `${import.meta.env.VITE_API_URL}${url}`;
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-5xl mx-auto">
                <div className="flex w-fit mx-auto justify-center rounded-full border-2 border-red-950 p-2 mb-8">
                    <img src="https://i.ibb.co.com/JRhqXQLZ/pust-logo.png" alt="PUST Logo" className="h-24 w-24 object-contain" />
                </div>

                {/* Profile Header */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8 flex flex-col md:flex-row items-center gap-8">
                    <img src={getImageUrl(submission.photo_url)} alt="Profile" className="w-32 h-32 rounded-xl object-cover border-4 border-blue-50 shadow-sm" />
                    <div className="text-center md:text-left flex-1">
                        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                            <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{submission.name}</h1>
                            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isOffline ? 'bg-blue-100 text-blue-700' : (isAdmitted ? (isAllDone ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700') : 'bg-yellow-100 text-yellow-700')}`}>
                                {isOffline ? 'Registered (Offline Payment)' : (isAdmitted ? (isAllDone ? 'Fully Registered' : 'Admission Confirmed (Fees Pending)') : 'Registration Pending')}
                            </span>
                        </div>
                        <p className="text-blue-600 font-bold text-lg">{submission.dept_name} (Dept Code: {PUST_DEPT_CODES[submission.dept_code] || submission.dept_code})</p>
                    </div>
                </div>

                {isOffline && (
                    <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6 mb-8 flex gap-4 items-start shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
                        <div className="bg-amber-500 text-white p-2.5 rounded-xl flex-shrink-0 shadow-sm shadow-amber-200">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-amber-800 uppercase tracking-wider mb-1">Physical Bank Payment Instructions</h3>
                            <p className="text-xs text-amber-700 leading-relaxed font-semibold">
                                Please print your completed <strong className="text-amber-900">Admission Form</strong> (using the button at the bottom of this page) and proceed directly to the designated university bank counter (<strong className="text-amber-900">Sonali Bank PLC, PUST Branch</strong>) to submit your admission fees. Keep your stamped bank deposit receipt safe as proof of payment for department verification on admission day.
                            </p>
                        </div>
                    </div>
                )}

                <div className="space-y-8 mb-12">
                    {/* Section 1: Application Identity */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="bg-slate-900 px-8 py-4">
                            <h2 className="text-white text-[10px] font-black uppercase tracking-[0.2em]">01. Application Identity</h2>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <InfoItem label="Admission Roll" value={submission.admission_roll} />
                            <InfoItem label="GST Applicant ID" value={submission.applicant_id} />
                            <InfoItem label="Session" value={submission.session} />
                            <InfoItem label="GST Unit" value={submission.unit} />
                            <InfoItem label="Merit Position" value={submission['Merit Position']} />
                            <InfoItem label="GST Score" value={submission.TOTAL} />
                            <InfoItem label="Department" value={submission.dept_name} />
                            <InfoItem label="Faculty" value={submission.faculty} />
                            <InfoItem label="Assigned Hall" value={submission.hall_name} />
                        </div>
                    </div>

                    {/* Section 2: Personal Details */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="bg-blue-600 px-8 py-4">
                            <h2 className="text-white text-[10px] font-black uppercase tracking-[0.2em]">02. Personal Details</h2>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <InfoItem label="Full Name (EN)" value={submission.name} />
                            <InfoItem label="Full Name (BN)" value={submission.name_bn} />
                            <InfoItem label="Date of Birth" value={submission.dob} />
                            <InfoItem label="Gender" value={submission.gender} />
                            <InfoItem label="Religion" value={submission.religion} />
                            <InfoItem label="Nationality" value={submission.nationality} />
                            <InfoItem label="Home District" value={submission.home_district} />
                            <InfoItem label="Marital Status" value={submission.marital_status} />
                            <InfoItem label="Blood Group" value={submission.blood_group} />
                            <InfoItem label="Medical Info" value={submission.medical_info} />
                            <InfoItem label="Scout/BNCC" value={submission.bncc_rover} />
                        </div>
                    </div>

                    {/* Section 3: Family & Guardian */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="bg-emerald-600 px-8 py-4">
                            <h2 className="text-white text-[10px] font-black uppercase tracking-[0.2em]">03. Family & Guardian Information</h2>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Parents</h3>
                                <InfoItem label="Father's Name" value={submission.fname} />
                                <InfoItem label="Father's Occupation" value={submission.father_occupation} />
                                <InfoItem label="Mother's Name" value={submission.mname} />
                                <InfoItem label="Mother's Occupation" value={submission.mother_occupation} />
                                <InfoItem label="Yearly Family Income" value={submission.family_income ? `৳ ${submission.family_income}` : ''} />
                            </div>
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Local Guardian</h3>
                                <InfoItem label="Guardian Name" value={submission.guardian_name} />
                                <InfoItem label="Guardian Relation" value={submission.guardian_relation} />
                                <InfoItem label="Guardian Mobile" value={submission.guardian_mobile} />
                                <InfoItem label="Guardian Address" value={submission.guardian_address} />
                            </div>
                        </div>
                    </div>

                    {/* Section 4: Contact & Addresses */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="bg-indigo-600 px-8 py-4">
                            <h2 className="text-white text-[10px] font-black uppercase tracking-[0.2em]">04. Contact & Addresses</h2>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Direct Contact</h3>
                                <InfoItem label="Student Mobile" value={submission.mobile} />
                                <InfoItem label="Emergency Contact" value={submission.emergency_contact_name} />
                                <InfoItem label="Emergency Phone" value={submission.emergency_contact_phone} />
                            </div>
                            <div className="space-y-6">
                                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Addresses</h3>
                                <InfoItem label="Present Address" value={submission.present_address} />
                                <InfoItem label="Permanent Address" value={submission.permanent_address} />
                            </div>
                        </div>
                    </div>

                    {/* Section 5: Academic Records */}
                    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="bg-amber-500 px-8 py-4">
                            <h2 className="text-white text-[10px] font-black uppercase tracking-[0.2em]">05. Academic Records (SSC & HSC)</h2>
                        </div>
                        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                                <h3 className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-6">Secondary School Certificate (SSC)</h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <InfoItem label="Board" value={submission.ssc_board} />
                                    <InfoItem label="Group" value={submission.ssc_study_group} />
                                    <InfoItem label="Roll No" value={submission.ssc_roll} />
                                    <InfoItem label="Registration" value={submission.ssc_regi} />
                                    <InfoItem label="Pass Year" value={submission.ssc_pass_year} />
                                    <InfoItem label="GPA" value={submission.ssc_gpa} />
                                </div>
                            </div>
                            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                                <h3 className="text-[10px] font-black text-blue-700 uppercase tracking-widest mb-6">Higher Secondary Certificate (HSC)</h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <InfoItem label="Board" value={submission.hsc_board} />
                                    <InfoItem label="Group" value={submission.hsc_study_group} />
                                    <InfoItem label="Roll No" value={submission.hsc_roll} />
                                    <InfoItem label="Registration" value={submission.hsc_regi} />
                                    <InfoItem label="Pass Year" value={submission.hsc_pass_year} />
                                    <InfoItem label="GPA" value={submission.hsc_gpa} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mb-12">
                    <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-6 px-4">06. Payment Status & Fees</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <PaymentStatusCard 
                            title="Admission Fee" 
                            status={paymentStatus?.registration?.status} 
                            amount={submission.admissionFee || paymentStatus?.registration?.amount || getTierAmount(submission.dept_code)} 
                            disabled={false}
                            loading={actionLoading.type === 'registration' && actionLoading.loading}
                            onPay={() => handleSubsequentPayment('registration')}
                            onVerify={() => handleVerifyPayment(submission.paymentStatus?.registration?.tranId || submission.lastTranId)}
                            verifying={verifying}
                            onSwitchToOnline={handleSwitchToOnline}
                            onSwitchToOffline={handleSwitchToOffline}
                        />
                        {isAssociationNeeded && (
                            <PaymentStatusCard 
                                title="Association Fee" 
                                status={paymentStatus?.association?.status} 
                                amount={submission.associationFee}
                                loading={actionLoading.type === 'association' && actionLoading.loading}
                                onPay={() => handleSubsequentPayment('association')}
                                disabled={!isRegistrationPaid}
                                onVerify={() => handleVerifyPayment(submission.paymentStatus?.association?.tranId)}
                                verifying={verifying}
                            />
                        )}
                    </div>
                </div>

                <div className={isOffline ? "max-w-md mx-auto mb-12" : "grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"}>
                    <button 
                        onClick={() => handleDownload('AdmissionForm', 'generate-pdf')}
                        disabled={!canDownloadForm || actionLoading.loading}
                        className={`p-6 rounded-2xl shadow-lg transition-all flex items-center justify-between group w-full ${canDownloadForm ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'}`}
                    >
                        <div className="text-left">
                            <p className="font-black text-lg uppercase tracking-tight">Admission Form</p>
                            <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">{canDownloadForm ? 'Download PDF Copy' : 'Admission Fee not paid'}</p>
                        </div>
                        <div className={`${canDownloadForm ? 'bg-blue-500' : 'bg-gray-200'} p-3 rounded-xl`}>
                            {actionLoading.type === 'AdmissionForm' ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>}
                        </div>
                    </button>

                    {!isOffline && (
                        <>
                            <button 
                                onClick={() => handleDownload('PaymentReceipt', 'generate-receipt')}
                                disabled={!canDownloadReceipt || actionLoading.loading}
                                className={`p-6 rounded-2xl shadow-lg transition-all flex items-center justify-between group ${canDownloadReceipt ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'}`}
                            >
                                <div className="text-left">
                                    <p className="font-black text-lg uppercase tracking-tight">Admission Receipt</p>
                                    <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">{canDownloadReceipt ? 'Official Receipt PDF' : 'Admission Fee not paid'}</p>
                                </div>
                                <div className={`${canDownloadReceipt ? 'bg-emerald-500' : 'bg-gray-200'} p-3 rounded-xl`}>
                                    {actionLoading.type === 'PaymentReceipt' ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>}
                                </div>
                            </button>

                            <button 
                                onClick={() => handleDownload('AssociationReceipt', 'generate-association-receipt')}
                                disabled={!isAssociationPaid || actionLoading.loading}
                                className={`p-6 rounded-2xl shadow-lg transition-all flex items-center justify-between group ${isAssociationPaid ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100' : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'}`}
                            >
                                <div className="text-left">
                                    <p className="font-black text-lg uppercase tracking-tight">Association Receipt</p>
                                    <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">{isAssociationPaid ? 'Department Fee Receipt' : 'Association Fee not paid'}</p>
                                </div>
                                <div className={`${isAssociationPaid ? 'bg-indigo-500' : 'bg-gray-200'} p-3 rounded-xl`}>
                                    {actionLoading.type === 'AssociationReceipt' ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.407 2.67 1a2.4 2.4 0 01.33 2M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.407-2.67-1a2.4 2.4 0 01-.33-2M12 16V7"></path></svg>}
                                </div>
                            </button>
                        </>
                    )}
                </div>

                <div className="text-center">
                    <button 
                        onClick={() => { sessionStorage.clear(); navigate('/student-login'); }}
                        className="text-gray-400 hover:text-red-600 font-bold text-xs uppercase tracking-[0.2em] transition-colors"
                    >
                        Sign Out Securely
                    </button>
                </div>
            </div>

            {/* Glassy Warning Overlays for Redirects & Verification */}
            {(actionLoading.loading && (actionLoading.type === 'registration' || actionLoading.type === 'association')) && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 transition-all">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl border border-gray-100 text-center animate-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Redirecting to Payment</h3>
                        <p className="text-sm text-slate-500 leading-relaxed mb-6">
                            We are securing your checkout session with SSLCommerz. Please wait.
                        </p>
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex gap-3 items-start text-left">
                            <span className="text-red-500 font-bold flex-shrink-0">⚠️</span>
                            <p className="text-xs text-red-800 font-semibold leading-relaxed">
                                <strong>CRITICAL:</strong> Do NOT close this window, press the back button, or refresh the page. Interrupting this process will lead to transaction failures.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {verifying && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 transition-all">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl border border-gray-100 text-center animate-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Verifying Payment</h3>
                        <p className="text-sm text-slate-500 leading-relaxed mb-6">
                            Querying bank logs to confirm your transaction status. Please wait.
                        </p>
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex gap-3 items-start text-left">
                            <span className="text-red-500 font-bold flex-shrink-0">⚠️</span>
                            <p className="text-xs text-red-800 font-semibold leading-relaxed">
                                <strong>CRITICAL:</strong> Do NOT navigate away, refresh, or go back. We are finalising your registration.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const BreakdownItem = ({ label, value }) => (
    <div className="flex justify-between items-center text-[10px]">
        <p className="text-gray-500 font-black uppercase tracking-tight">{label}</p>
        <p className="font-black text-gray-800 tracking-tight">৳{value}</p>
    </div>
);

const PaymentStatusCard = ({ title, status, amount, onPay, loading, disabled, onVerify, verifying, onSwitchToOnline, onSwitchToOffline }) => {
    const isPaid = status === 'Paid';
    const isOffline = status === 'Offline';
    
    let bgBorderClass = 'bg-white border-gray-200';
    let statusClass = 'bg-yellow-400 text-yellow-900';
    let textClass = 'text-gray-800';
    
    if (isPaid) {
        bgBorderClass = 'bg-green-50 border-green-200';
        statusClass = 'bg-green-600 text-white';
        textClass = 'text-green-700';
    } else if (isOffline) {
        bgBorderClass = 'bg-blue-50 border-blue-200';
        statusClass = 'bg-blue-600 text-white';
        textClass = 'text-blue-700';
    }

    return (
        <div className={`p-6 rounded-2xl border ${bgBorderClass} flex flex-col justify-between h-full shadow-sm`}>
            <div>
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400">{title}</h3>
                    <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${statusClass}`}>
                        {status || 'Unpaid'}
                    </span>
                </div>
                <p className={`text-2xl font-black ${textClass}`}>৳ {amount}</p>
            </div>
            {!isPaid && !isOffline && (
                <div className="space-y-2 mt-6">
                    <button 
                        onClick={onPay}
                        disabled={loading || disabled}
                        className={`w-full py-2.5 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all ${disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-100'}`}
                    >
                        {loading ? 'Processing...' : 'Pay Now'}
                    </button>
                    {onVerify && (
                        <button 
                            onClick={onVerify}
                            disabled={verifying}
                            className="w-full py-2 rounded-lg font-bold text-[9px] uppercase tracking-widest bg-gray-50 text-gray-700 hover:bg-gray-100 transition-all border border-gray-200"
                        >
                            {verifying ? 'Verifying...' : '🔄 Verify Payment'}
                        </button>
                    )}
                    {title === 'Admission Fee' && onSwitchToOffline && (
                        <button 
                            onClick={onSwitchToOffline}
                            disabled={loading}
                            className="w-full py-2.5 rounded-lg font-black text-[10px] uppercase tracking-widest bg-amber-50 text-amber-700 hover:bg-amber-100 transition-all border border-amber-200"
                        >
                            Switch to Offline Payment
                        </button>
                    )}
                </div>
            )}
            {isOffline && title === 'Admission Fee' && onSwitchToOnline && (
                <div className="mt-6">
                    <button 
                        onClick={onSwitchToOnline}
                        disabled={loading}
                        className="w-full py-2.5 rounded-lg font-black text-[10px] uppercase tracking-widest bg-yellow-500 text-yellow-950 hover:bg-yellow-600 transition-all shadow-md shadow-yellow-100"
                    >
                        Switch to Online Payment
                    </button>
                </div>
            )}
        </div>
    );
};

const InfoItem = ({ label, value }) => (
    <div className="border-b border-gray-50 pb-2">
        <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mb-1">{label}</p>
        <p className="text-gray-800 font-bold">{value || 'N/A'}</p>
    </div>
);

export default StudentDashboard;
