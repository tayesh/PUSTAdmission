import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const RegistrationSuccess = () => {
    const [submission, setSubmission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [pdfLoading, setPdfLoading] = useState(false);
    const [receiptLoading, setReceiptLoading] = useState(false);
    const [currentPayment, setCurrentPayment] = useState({ amount: '', tranId: '', date: '' });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchSubmission = async () => {
            const params = new URLSearchParams(window.location.search);
            const tran = params.get('tran');

            if (!tran) {
                setError('Invalid registration link.');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/submission/${tran}`);
                if (response.status === 404) {
                    setError('Registration not found or payment not confirmed yet.');
                } else if (!response.ok) {
                    setError('Failed to fetch registration data.');
                } else {
                    const data = await response.json();
                    setSubmission(data);
                    
                    // Identify which payment we are showing
                    const pStatus = data.paymentStatus || {};
                    if (tran.startsWith('ASS')) {
                        const assoc = pStatus.association || {};
                        setCurrentPayment({
                            amount: assoc.amount || 'N/A',
                            tranId: assoc.bankTranId || tran,
                            date: assoc.paidAt || 'N/A'
                        });
                    } else {
                        const reg = pStatus.registration || {};
                        setCurrentPayment({
                            amount: reg.amount || 'N/A',
                            tranId: reg.bankTranId || tran,
                            date: reg.paidAt || 'N/A'
                        });

                        // Only auto-download form for initial registration
                        setTimeout(() => {
                            handleDownloadPdf(tran, data.admission_roll, data.session, data.unit);
                        }, 1000);
                    }
                }
            } catch (err) {
                setError('Connection error. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchSubmission();
    }, []);

    const handleDownloadPdf = async (tranId, roll, session, unit) => {
        if (!tranId) {
            const params = new URLSearchParams(window.location.search);
            tranId = params.get('tran');
        }
        if (!roll && submission) roll = submission.admission_roll;
        
        const s = session || submission?.session;
        const u = unit || submission?.unit;

        setPdfLoading(true);
        try {
            const identifier = roll || tranId;
            const response = await fetch(`${import.meta.env.VITE_API_URL}/generate-pdf/${identifier}?session=${s}&unit=${u}`);
            if (!response.ok) throw new Error('PDF generation failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `PUST_Admission_Form_${roll || 'Form'}.pdf`;
            document.body.appendChild(a);
            a.click();

            setTimeout(() => {
                window.URL.revokeObjectURL(url);
                a.remove();
            }, 100);
        } catch (err) {
            console.error(err);
        } finally {
            setPdfLoading(false);
        }
    };

    const handleDownloadReceipt = async (type = 'admission') => {
        const params = new URLSearchParams(window.location.search);
        const tranId = params.get('tran');
        const identifier = submission?.admission_roll || tranId;
        
        const endpoint = type === 'association' ? 'generate-association-receipt' : 'generate-receipt';
        const fileName = type === 'association' ? 'Association_Receipt' : 'Admission_Receipt';

        setReceiptLoading(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/${endpoint}/${identifier}?session=${submission?.session}&unit=${submission?.unit}`);
            if (!response.ok) throw new Error('Receipt generation failed');
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `PUST_${fileName}_${submission?.admission_roll || 'Receipt'}.pdf`;
            document.body.appendChild(a);
            a.click();
            
            setTimeout(() => {
                window.URL.revokeObjectURL(url);
                a.remove();
            }, 100);
        } catch (err) {
            alert('Failed to generate Receipt. Please try again later.');
        } finally {
            setReceiptLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-green-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
                <div className="bg-white max-w-md w-full rounded-2xl shadow-xl p-10 text-center border border-red-100">
                    <div className="text-red-500 mb-6">
                        <svg className="mx-auto" width="80" height="80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-black text-red-700 mb-4 uppercase">Error</h1>
                    <p className="text-gray-600 font-bold mb-8">{error}</p>
                    <button 
                        onClick={() => navigate('/')}
                        className="bg-red-600 text-white font-black px-8 py-3 rounded-xl hover:bg-red-700 transition-colors uppercase tracking-widest text-sm"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    const isAssocPayment = new URLSearchParams(window.location.search).get('tran')?.startsWith('ASS');

    return (
        <div className="bg-green-50 min-h-screen flex items-center justify-center p-4">
            <div className="bg-white max-w-2xl w-full mx-auto rounded-2xl shadow-xl p-10 border border-green-100">
                <div className="text-center mb-8">
                    <img src="https://i.ibb.co.com/JRhqXQLZ/pust-logo.png" alt="PUST Logo" className="w-24 h-24 mx-auto mb-6 object-contain" />
                    <div className="text-green-600 mb-4">
                        <svg className="mx-auto" width="80" height="80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-black text-green-700 uppercase tracking-tight">
                        {isAssocPayment ? 'Association Fee Paid!' : 'Registration Successful!'}
                    </h1>
                    <p className="text-gray-500 font-bold mt-2">
                        {isAssocPayment ? 'Your department association fee has been confirmed.' : 'Your admission has been confirmed.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-8 rounded-2xl border border-gray-100 mb-8">
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Admission Roll</p>
                        <p className="font-bold text-gray-800">{submission.admission_roll}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Department</p>
                        <p className="font-bold text-gray-800">{submission.dept_name}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Hall Assigned</p>
                        <p className="font-bold text-gray-800">{submission.hall_name || 'N/A'}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Session</p>
                        <p className="font-bold text-gray-800">{submission.session}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Unit</p>
                        <p className="font-bold text-gray-800">Unit {submission.unit}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Amount Paid</p>
                        <p className="font-bold text-gray-800">৳{currentPayment.amount}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Bank Receipt No</p>
                        <p className="font-mono text-xs font-bold text-blue-600">{currentPayment.tranId}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Payment Date</p>
                        <p className="font-bold text-gray-800">
                            {currentPayment.date !== 'N/A' ? new Date(currentPayment.date).toLocaleDateString('en-GB', {
                                day: '2-digit', month: 'short', year: 'numeric',
                                hour: '2-digit', minute: '2-digit'
                            }) : 'N/A'}
                        </p>
                    </div>
                </div>

                <div className="text-center space-y-4">
                    {!isAssocPayment ? (
                        <>
                            <button 
                                onClick={() => handleDownloadPdf()}
                                disabled={pdfLoading}
                                className="w-full bg-blue-600 text-white font-black py-4 rounded-xl shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all transform active:scale-95 uppercase tracking-widest disabled:opacity-60"
                            >
                                {pdfLoading ? 'Generating Form...' : 'Download Admission Form (PDF)'}
                            </button>

                            <button 
                                onClick={() => handleDownloadReceipt('admission')}
                                disabled={receiptLoading}
                                className="w-full bg-emerald-600 text-white font-black py-4 rounded-xl shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all transform active:scale-95 uppercase tracking-widest disabled:opacity-60"
                            >
                                {receiptLoading ? 'Generating Receipt...' : 'Download Admission Receipt (PDF)'}
                            </button>
                        </>
                    ) : (
                        <button 
                            onClick={() => handleDownloadReceipt('association')}
                            disabled={receiptLoading}
                            className="w-full bg-indigo-600 text-white font-black py-4 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all transform active:scale-95 uppercase tracking-widest disabled:opacity-60"
                        >
                            {receiptLoading ? 'Generating Receipt...' : 'Download Association Receipt (PDF)'}
                        </button>
                    )}

                    <button 
                        onClick={() => navigate('/student-dashboard')}
                        className="w-full bg-slate-100 text-slate-600 font-black py-4 rounded-xl hover:bg-slate-200 transition-all uppercase tracking-widest text-xs"
                    >
                        Go to Student Dashboard
                    </button>

                    <p className="mt-4 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                        Please download and print your documents for your records.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RegistrationSuccess;
