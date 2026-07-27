import React from 'react';
import { Link } from 'react-router-dom';

const PaymentSuccess = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-green-50 px-4">
            <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
                <div className="text-green-600 mb-4">
                    <svg className="mx-auto" width="80" height="80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Successful!</h1>
                <p className="text-gray-600 mb-8">
                    Your registration has been confirmed. You will receive an email confirmation shortly.
                </p>
                <Link to="/" className="inline-block bg-green-600 text-white px-6 py-3 rounded font-bold hover:bg-green-700 transition-colors">
                    Back to Home
                </Link>
            </div>
        </div>
    );
};

export default PaymentSuccess;
