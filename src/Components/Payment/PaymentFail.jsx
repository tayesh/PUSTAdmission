import React from 'react';
import { Link } from 'react-router-dom';

const PaymentFail = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 px-4">
            <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
                <div className="text-red-600 mb-4">
                    <svg className="mx-auto" width="80" height="80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Payment Failed</h1>
                <p className="text-gray-600 mb-8">
                    Something went wrong during your payment. Please try again.
                </p>
                <div className="flex gap-4 justify-center">
                    <Link to="/" className="inline-block bg-red-600 text-white px-6 py-3 rounded font-bold hover:bg-red-700 transition-colors">
                        Try Again
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentFail;
