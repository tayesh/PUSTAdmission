import React, { useState } from 'react';

const EditContext = React.createContext();

const Section = ({ title, children }) => (
    <div className="mb-8">
        <h4 className="text-sm font-black text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-8 h-px bg-blue-200"></span>
            {title}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
            {children}
        </div>
    </div>
);

const DataField = ({ label, value, fieldKey, options = null, fullWidth = false }) => {
    const context = React.useContext(EditContext);
    if (!context) return null;
    const { isEditing, editedData, setEditedData } = context;

    if (isEditing && fieldKey) {
        const val = editedData[fieldKey];
        return (
            <div className={fullWidth ? "col-span-full" : ""}>
                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">{label}</label>
                {options ? (
                    <select 
                        value={val || ''} 
                        onChange={(e) => setEditedData({ ...editedData, [fieldKey]: e.target.value })}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                    >
                        <option value="">Select...</option>
                        {options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                ) : (
                    <input 
                        type="text" 
                        value={val || ''} 
                        onChange={(e) => setEditedData({ ...editedData, [fieldKey]: e.target.value })}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                    />
                )}
            </div>
        );
    }
    return (
        <div className={fullWidth ? "col-span-full" : ""}>
            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">{label}</p>
            <p className="font-bold text-gray-800 break-words">{(value !== undefined && value !== null && value !== "") ? value : 'N/A'}</p>
        </div>
    );
};

const SubmissionDetailsModal = ({ submission, onClose }) => {
    if (!submission) return null;

    const [verifying, setVerifying] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editedData, setEditedData] = useState({});
    
    // Payment status states
    const [regStatus, setRegStatus] = useState('');
    const [assocStatus, setAssocStatus] = useState('');
    const [regTranId, setRegTranId] = useState('');
    const [assocTranId, setAssocTranId] = useState('');
    const [regBankTranId, setRegBankTranId] = useState('');
    const [assocBankTranId, setAssocBankTranId] = useState('');
    const [regAmount, setRegAmount] = useState('');
    const [assocAmount, setAssocAmount] = useState('');

    const startEditing = () => {
        setEditedData({ ...submission });
        const pStatus = submission.paymentStatus || {};
        
        setRegStatus(pStatus.registration?.status || (typeof pStatus === 'string' ? pStatus : 'unpaid'));
        setRegTranId(pStatus.registration?.tranId || submission.tranId || '');
        setRegBankTranId(pStatus.registration?.bankTranId || submission.bankReceiptNo || '');
        setRegAmount(pStatus.registration?.amount || submission.feeAmount || '');
        
        setAssocStatus(pStatus.association?.status || 'unpaid');
        setAssocTranId(pStatus.association?.tranId || '');
        setAssocBankTranId(pStatus.association?.bankTranId || '');
        setAssocAmount(pStatus.association?.amount || '');
        
        setIsEditing(true);
    };

    const cancelEditing = () => {
        setIsEditing(false);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/admin/update-submission/${submission._id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    editedData,
                    paymentStatus: {
                        registration: {
                            status: regStatus,
                            tranId: regTranId,
                            bankTranId: regBankTranId,
                            amount: regAmount ? parseFloat(regAmount) : 0,
                            paidAt: regStatus === 'Paid' ? (submission.paymentStatus?.registration?.paidAt || new Date()) : null
                        },
                        association: {
                            status: assocStatus,
                            tranId: assocTranId,
                            bankTranId: assocBankTranId,
                            amount: assocAmount ? parseFloat(assocAmount) : 0,
                            paidAt: assocStatus === 'Paid' ? (submission.paymentStatus?.association?.paidAt || new Date()) : null
                        }
                    }
                })
            });

            if (response.ok) {
                alert('Submission updated successfully!');
                setIsEditing(false);
                onClose();
                window.location.reload();
            } else {
                const data = await response.json();
                alert(`Error: ${data.message}`);
            }
        } catch (err) {
            console.error('Error saving submission:', err);
            alert('Failed to save submission.');
        } finally {
            setSaving(false);
        }
    };

    const handleVerifyPayment = async (tranId) => {
        setVerifying(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/verify-student-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    transId: tranId,
                    roll: submission.admission_roll,
                    session: submission.session
                })
            });
            const data = await response.json();
            if (data.success) {
                alert(data.message || 'Payment verified successfully!');
                onClose();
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

    const getImageUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) return url;
        return `${import.meta.env.VITE_API_URL}${url}`;
    };

    return (
        <EditContext.Provider value={{ isEditing, editedData, setEditedData }}>
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 z-50 animate-in fade-in duration-300">
            <div className="bg-white rounded-3xl sm:rounded-[2.5rem] shadow-2xl max-w-5xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="sticky top-0 z-10 p-5 sm:p-8 border-b border-gray-100 bg-white/95 backdrop-blur-md pr-16 sm:pr-24">
                    <div>
                        <h3 className="text-xl sm:text-3xl font-black text-gray-800 uppercase tracking-tighter leading-tight break-words pr-2">
                            {submission.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2">
                            <p className="text-blue-600 font-mono font-black text-xs sm:text-lg bg-blue-50 px-2 sm:px-3 py-0.5 sm:py-1 rounded-xl">
                                Roll: {submission.admission_roll}
                            </p>
                            <span className="text-gray-200 hidden sm:inline">|</span>
                            {(() => {
                                const regStatusLabel = typeof submission.paymentStatus === 'object' 
                                    ? submission.paymentStatus?.registration?.status 
                                    : submission.paymentStatus;

                                return (
                                    <span className={`px-2 sm:px-3 py-0.5 sm:py-1 rounded-xl text-[10px] sm:text-xs font-black uppercase tracking-widest ${
                                        regStatusLabel === 'Paid' ? 'bg-green-100 text-green-700' : 
                                        regStatusLabel === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                                        'bg-red-100 text-red-700'
                                    }`}>
                                        {regStatusLabel || 'Unpaid'}
                                    </span>
                                );
                            })()}
                        </div>
                    </div>
                    
                    <div className="mt-4 flex flex-wrap gap-2 items-center">
                        {isEditing ? (
                            <>
                                <button 
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2 sm:py-3 px-4 sm:px-5 rounded-xl sm:rounded-2xl shadow-md disabled:opacity-50 transition-all uppercase tracking-wider flex items-center gap-2"
                                >
                                    {saving ? 'Saving...' : '💾 Save Changes'}
                                </button>
                                <button 
                                    onClick={cancelEditing}
                                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-black text-xs py-2 sm:py-3 px-4 sm:px-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-wider"
                                >
                                    ❌ Cancel
                                </button>
                            </>
                        ) : (
                            <>
                                <button 
                                    onClick={startEditing}
                                    className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-black text-xs py-2 sm:py-3 px-4 sm:px-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-wider flex items-center gap-2"
                                >
                                    ✏️ Edit Student Info
                                </button>
                                {(() => {
                                    const regStatusLabel = typeof submission.paymentStatus === 'object' 
                                        ? submission.paymentStatus?.registration?.status 
                                        : submission.paymentStatus;
                                    const isFinalized = regStatusLabel === 'Paid' || regStatusLabel === 'Offline';

                                    if (!isFinalized) return null;

                                    return (
                                        <>
                                            <a 
                                                href={`${import.meta.env.VITE_API_URL}/generate-pdf/${submission.admission_roll}?session=${submission.session}&unit=${submission.unit}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="bg-violet-50 hover:bg-violet-100 text-violet-700 font-black text-xs py-2 sm:py-3 px-4 sm:px-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-wider flex items-center gap-2 shadow-sm text-center justify-center decoration-none"
                                            >
                                                📄 Download Form
                                            </a>
                                            <a 
                                                href={`${import.meta.env.VITE_API_URL}/generate-receipt/${submission.admission_roll}?session=${submission.session}&unit=${submission.unit}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-black text-xs py-2 sm:py-3 px-4 sm:px-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-wider flex items-center gap-2 shadow-sm text-center justify-center decoration-none"
                                            >
                                                🧾 Download Receipt
                                            </a>
                                            {submission.paymentStatus?.association?.status === 'Paid' && (
                                                <a 
                                                    href={`${import.meta.env.VITE_API_URL}/generate-association-receipt/${submission.admission_roll}?session=${submission.session}&unit=${submission.unit}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="bg-amber-50 hover:bg-amber-100 text-amber-700 font-black text-xs py-2 sm:py-3 px-4 sm:px-5 rounded-xl sm:rounded-2xl transition-all uppercase tracking-wider flex items-center gap-2 shadow-sm text-center justify-center decoration-none"
                                                >
                                                    🤝 Assoc Receipt
                                                </a>
                                            )}
                                        </>
                                    );
                                })()}
                            </>
                        )}
                    </div>

                    {/* Absolute Close Button */}
                    <button 
                        onClick={onClose} 
                        disabled={isEditing}
                        className="absolute top-4 right-4 sm:top-6 sm:right-6 bg-gray-50 p-2 sm:p-4 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all transform hover:rotate-90 active:scale-90 shadow-sm disabled:opacity-55 disabled:cursor-not-allowed"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-4 sm:p-8 lg:p-12">
                    {/* Media section: Photo & Signature */}
                    <div className="flex flex-wrap gap-8 mb-10 pb-10 border-b border-gray-100">
                        <div className="flex-shrink-0">
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-3">Profile Photo</p>
                            {submission.photo_url ? (
                                <img 
                                    src={getImageUrl(submission.photo_url)} 
                                    alt="Profile" 
                                    className="w-40 h-40 object-cover rounded-2xl border-4 border-white shadow-xl ring-1 ring-gray-100" 
                                />
                            ) : (
                                <div className="w-40 h-40 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 text-xs font-bold">No Photo</div>
                            )}
                        </div>
                        <div className="flex-shrink-0">
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-3">Signature</p>
                            {submission.signature_url ? (
                                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-lg w-64">
                                    <img 
                                        src={getImageUrl(submission.signature_url)} 
                                        alt="Signature" 
                                        className="w-full h-16 object-contain" 
                                    />
                                </div>
                            ) : (
                                <div className="w-64 h-24 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 text-xs font-bold">No Signature</div>
                            )}
                        </div>
                    </div>

                    {/* Personal Info */}
                    <Section title="Personal Information">
                        <DataField label="Name (English)" value={isEditing ? editedData.name : submission.name} fieldKey="name" />
                        <DataField label="Name (Bangla)" value={isEditing ? editedData.name_bn : submission.name_bn} fieldKey="name_bn" />
                        <DataField label="Gender" value={isEditing ? editedData.gender : submission.gender} fieldKey="gender" options={['Male', 'Female', 'Other']} />
                        <DataField label="Date of Birth" value={isEditing ? editedData.dob : submission.dob} fieldKey="dob" />
                        <DataField label="Blood Group" value={isEditing ? editedData.blood_group : submission.blood_group} fieldKey="blood_group" options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']} />
                        <DataField label="Religion" value={isEditing ? editedData.religion : submission.religion} fieldKey="religion" options={['Islam', 'Hinduism', 'Buddhism', 'Christianity', 'Other']} />
                        <DataField label="Marital Status" value={isEditing ? editedData.marital_status : submission.marital_status} fieldKey="marital_status" options={['Single', 'Married']} />
                        <DataField label="Nationality" value={isEditing ? editedData.nationality : submission.nationality} fieldKey="nationality" />
                        <DataField label="Mobile" value={isEditing ? editedData.mobile : submission.mobile} fieldKey="mobile" />
                        <DataField label="Home District" value={isEditing ? editedData.home_district : submission.home_district} fieldKey="home_district" />
                    </Section>

                    {/* Academic Info */}
                    <Section title="Admission & Performance">
                        <DataField label="Department" value={isEditing ? editedData.dept_name : submission.dept_name} fieldKey="dept_name" />
                        <DataField label="Hall Name" value={isEditing ? editedData.hall_name : submission.hall_name} fieldKey="hall_name" options={['Ganatantra Hall', 'July 6 Hall', 'Matribhasha Hall', 'Shadhinata Hall']} />
                        <DataField label="Session" value={isEditing ? editedData.session : submission.session} fieldKey="session" />
                        <DataField label="Unit" value={isEditing ? editedData.unit : submission.unit} fieldKey="unit" />
                        <DataField label="Merit Position" value={isEditing ? editedData['Merit Position'] : submission['Merit Position']} fieldKey="Merit Position" />
                        <DataField label="GST Total Score" value={isEditing ? editedData.TOTAL : submission.TOTAL} fieldKey="TOTAL" />
                    </Section>

                    {/* Education */}
                    <Section title="HSC Details">
                        <DataField label="Board" value={isEditing ? editedData.hsc_board : submission.hsc_board} fieldKey="hsc_board" />
                        <DataField label="Passing Year" value={isEditing ? editedData.hsc_pass_year : submission.hsc_pass_year} fieldKey="hsc_pass_year" />
                        <DataField label="Group" value={isEditing ? editedData.hsc_study_group : submission.hsc_study_group} fieldKey="hsc_study_group" />
                        <DataField label="Roll" value={isEditing ? editedData.hsc_roll : submission.hsc_roll} fieldKey="hsc_roll" />
                        <DataField label="Registration" value={isEditing ? editedData.hsc_regi : submission.hsc_regi} fieldKey="hsc_regi" />
                        <DataField label="GPA" value={isEditing ? editedData.hsc_gpa : submission.hsc_gpa} fieldKey="hsc_gpa" />
                    </Section>

                    <Section title="SSC Details">
                        <DataField label="Board" value={isEditing ? editedData.ssc_board : submission.ssc_board} fieldKey="ssc_board" />
                        <DataField label="Passing Year" value={isEditing ? editedData.ssc_pass_year : submission.ssc_pass_year} fieldKey="ssc_pass_year" />
                        <DataField label="Group" value={isEditing ? editedData.ssc_study_group : submission.ssc_study_group} fieldKey="ssc_study_group" />
                        <DataField label="Roll" value={isEditing ? editedData.ssc_roll : submission.ssc_roll} fieldKey="ssc_roll" />
                        <DataField label="Registration" value={isEditing ? editedData.ssc_regi : submission.ssc_regi} fieldKey="ssc_regi" />
                        <DataField label="GPA" value={isEditing ? editedData.ssc_gpa : submission.ssc_gpa} fieldKey="ssc_gpa" />
                    </Section>

                    {/* Family Info */}
                    <Section title="Family & Guardian">
                        <DataField label="Father's Name" value={isEditing ? editedData.fname : submission.fname} fieldKey="fname" />
                        <DataField label="Father's Occupation" value={isEditing ? editedData.father_occupation : submission.father_occupation} fieldKey="father_occupation" />
                        <DataField label="Father's Phone" value={isEditing ? editedData.father_phone : submission.father_phone} fieldKey="father_phone" />
                        <DataField label="Mother's Name" value={isEditing ? editedData.mname : submission.mname} fieldKey="mname" />
                        <DataField label="Mother's Occupation" value={isEditing ? editedData.mother_occupation : submission.mother_occupation} fieldKey="mother_occupation" />
                        <DataField label="Family Annual Income" value={isEditing ? editedData.family_income : submission.family_income} fieldKey="family_income" />
                        <DataField label="Guardian Name" value={isEditing ? editedData.guardian_name : submission.guardian_name} fieldKey="guardian_name" />
                        <DataField label="Guardian Relation" value={isEditing ? editedData.guardian_relation : submission.guardian_relation} fieldKey="guardian_relation" />
                        <DataField label="Guardian Mobile" value={isEditing ? editedData.guardian_mobile : submission.guardian_mobile} fieldKey="guardian_mobile" />
                        <DataField label="Guardian Address" value={isEditing ? editedData.guardian_address : submission.guardian_address} fieldKey="guardian_address" fullWidth />
                    </Section>

                    {/* Address & Others */}
                    <Section title="Addresses & Others">
                        <DataField label="Present Address" value={isEditing ? editedData.present_address : submission.present_address} fieldKey="present_address" fullWidth />
                        <DataField label="Permanent Address" value={isEditing ? editedData.permanent_address : submission.permanent_address} fieldKey="permanent_address" fullWidth />
                        <DataField label="BNCC / Rover" value={isEditing ? editedData.bncc_rover : submission.bncc_rover} fieldKey="bncc_rover" />
                        <DataField label="Medical Information" value={isEditing ? editedData.medical_info : submission.medical_info} fieldKey="medical_info" fullWidth />
                    </Section>

                    {/* Payment Info */}
                    {isEditing ? (
                        <Section title="Edit Payment Statuses">
                            <div>
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">Admission Status</label>
                                <select 
                                    value={regStatus} 
                                    onChange={(e) => setRegStatus(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                                >
                                    <option value="Paid">Paid</option>
                                    <option value="unpaid">unpaid</option>
                                    <option value="Offline">Offline</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">Admission Tran ID</label>
                                <input 
                                    type="text" 
                                    value={regTranId} 
                                    onChange={(e) => setRegTranId(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">Admission Bank Tran ID</label>
                                <input 
                                    type="text" 
                                    value={regBankTranId} 
                                    onChange={(e) => setRegBankTranId(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">Admission Amount</label>
                                <input 
                                    type="text" 
                                    value={regAmount} 
                                    onChange={(e) => setRegAmount(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">Association Status</label>
                                <select 
                                    value={assocStatus} 
                                    onChange={(e) => setAssocStatus(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                                >
                                    <option value="Paid">Paid</option>
                                    <option value="unpaid">unpaid</option>
                                    <option value="Offline">Offline</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">Association Tran ID</label>
                                <input 
                                    type="text" 
                                    value={assocTranId} 
                                    onChange={(e) => setAssocTranId(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">Association Bank Tran ID</label>
                                <input 
                                    type="text" 
                                    value={assocBankTranId} 
                                    onChange={(e) => setAssocBankTranId(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 block">Association Amount</label>
                                <input 
                                    type="text" 
                                    value={assocAmount} 
                                    onChange={(e) => setAssocAmount(e.target.value)}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        </Section>
                    ) : (
                        <>
                            {(() => {
                                const regStatusVal = typeof submission.paymentStatus === 'object' ? submission.paymentStatus?.registration?.status : submission.paymentStatus;
                                const regTranIdVal = submission.paymentStatus?.registration?.tranId || submission.tranId;

                                return (
                                    <Section title="Admission Fee Payment">
                                        <DataField label="Transaction ID" value={regTranIdVal} />
                                        <DataField label="Paid Amount" value={submission.paymentStatus?.registration?.amount ? `৳${submission.paymentStatus.registration.amount}` : (submission.feeAmount ? `৳${submission.feeAmount}` : null)} />
                                        <DataField label="Bank Tran ID" value={submission.paymentStatus?.registration?.bankTranId || submission.bankReceiptNo} />
                                        <DataField label="Payment Date" value={submission.paymentStatus?.registration?.paidAt ? new Date(submission.paymentStatus.registration.paidAt).toLocaleString() : submission.paymentDate} />
                                        <DataField label="Submission Date" value={(() => {
                                            const dateVal = submission.submittedAt || submission.createdAt || submission.finalizedAt;
                                            if (!dateVal) return null;
                                            const dateObj = dateVal?.$date ? new Date(dateVal.$date) : new Date(dateVal);
                                            return isNaN(dateObj.getTime()) ? null : dateObj.toLocaleString();
                                        })()} />
                                        {regTranIdVal && (
                                            <div className="col-span-full mt-4">
                                                <button 
                                                    onClick={() => handleVerifyPayment(regTranIdVal)}
                                                    disabled={verifying}
                                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-md disabled:opacity-50 transition-colors uppercase tracking-wider"
                                                >
                                                    {verifying ? 'Verifying...' : '🔄 Verify Admission Fee Payment'}
                                                </button>
                                            </div>
                                        )}
                                    </Section>
                                );
                            })()}

                            {submission.paymentStatus?.association && (() => {
                                const assocStatusVal = submission.paymentStatus.association.status;
                                const assocTranIdVal = submission.paymentStatus.association.tranId;

                                return (
                                    <Section title="Association Fee Payment">
                                        <DataField label="Status" value={assocStatusVal} />
                                        <DataField label="Transaction ID" value={assocTranIdVal} />
                                        <DataField label="Paid Amount" value={submission.paymentStatus.association.amount ? `৳${submission.paymentStatus.association.amount}` : null} />
                                        <DataField label="Bank Tran ID" value={submission.paymentStatus.association.bankTranId} />
                                        <DataField label="Payment Date" value={submission.paymentStatus.association.paidAt ? new Date(submission.paymentStatus.association.paidAt).toLocaleString() : null} />
                                        {assocTranIdVal && (
                                            <div className="col-span-full mt-4">
                                                <button 
                                                    onClick={() => handleVerifyPayment(assocTranIdVal)}
                                                    disabled={verifying}
                                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-md disabled:opacity-50 transition-colors uppercase tracking-wider"
                                                >
                                                    {verifying ? 'Verifying...' : '🔄 Verify Association Fee Payment'}
                                                </button>
                                            </div>
                                        )}
                                    </Section>
                                );
                            })()}
                        </>
                    )}
                </div>
            </div>
        </div>
        </EditContext.Provider>
    );
};

export default SubmissionDetailsModal;
