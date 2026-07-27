import React from 'react';
import { Link } from 'react-router-dom';

const PaymentCancel = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-yellow-50 px-4">
            <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
                <div className="text-yellow-500 mb-4">
                    <svg className="mx-auto" width="80" height="80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Cancelled</h1>
                <p className="text-gray-600 mb-8">
                    Your payment was cancelled. You can return to the form and try again whenever you're ready.
                </p>
                <Link to="/" className="inline-block bg-yellow-600 text-white px-6 py-3 rounded font-bold hover:bg-yellow-700 transition-colors">
                    Back to Form
                </Link>
            </div>
        </div>
    );
};

export default PaymentCancel;
