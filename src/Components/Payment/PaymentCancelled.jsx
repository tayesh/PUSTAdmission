import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const PaymentCancelled = () => {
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
        <div className="bg-yellow-50 min-h-screen flex items-center justify-center p-4">
            <div className="bg-white max-w-md w-full mx-auto rounded-2xl shadow-xl p-10 text-center border border-yellow-100">
                <div className="text-yellow-500 mb-6">
                    <svg className="mx-auto" width="80" height="80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-black text-yellow-700 uppercase tracking-tight mb-4">Payment Cancelled</h1>
                <p className="text-gray-600 font-bold mb-10 leading-relaxed">
                    You cancelled the payment. Your registration is incomplete. You can try again anytime before the deadline.
                </p>
                <button 
                    onClick={handleTryAgain}
                    className="bg-yellow-500 text-white font-black px-10 py-4 rounded-xl hover:bg-yellow-600 transition-all transform active:scale-95 uppercase tracking-widest text-sm shadow-lg shadow-yellow-100"
                >
                    Login Again to Register
                </button>
            </div>
        </div>
    );
};

export default PaymentCancelled;
