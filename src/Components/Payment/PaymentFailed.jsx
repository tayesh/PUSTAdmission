import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const PaymentFailed = () => {
    const navigate = useNavigate();

    const handleTryAgain = async () => {
        const tran = sessionStorage.getItem('pendingTranId');
        if (tran) {
            // Check if this tran actually ended up paid
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL}/submission/${tran}`);
                if (res.ok) {
                    // Payment was actually successful
                    window.location.href = `/registration-success?tran=${tran}`;
                    return;
                }
            } catch (err) {
                // ignore, proceed to login
            }
        }
        sessionStorage.removeItem('pendingTranId');
        window.location.href = '/student-login';
    };

    return (
        <div className="bg-red-50 min-h-screen flex items-center justify-center p-4">
            <div className="bg-white max-w-md w-full mx-auto rounded-2xl shadow-xl p-10 text-center border border-red-100">
                <div className="text-red-500 mb-6">
                    <svg className="mx-auto" width="80" height="80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </div>
                <h1 className="text-3xl font-black text-red-700 uppercase tracking-tight mb-4">Payment Failed</h1>
                <p className="text-gray-600 font-bold mb-10 leading-relaxed">
                    Your payment could not be processed. No amount has been deducted. Please try again.
                </p>
                <button 
                    onClick={handleTryAgain}
                    className="bg-red-600 text-white font-black px-10 py-4 rounded-xl hover:bg-red-700 transition-all transform active:scale-95 uppercase tracking-widest text-sm shadow-lg shadow-red-100"
                >
                    Login Again to Retry
                </button>
            </div>
        </div>
    );
};

export default PaymentFailed;
