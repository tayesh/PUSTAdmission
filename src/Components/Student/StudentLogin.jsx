import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const StudentLogin = () => {
    const [credentials, setCredentials] = useState({
        applicant_id: '',
        applicant_password: '',
        session: '2025-26',
        unit: 'A'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        sessionStorage.removeItem('studentData');
    }, []);

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/student-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials)
            });
            const data = await response.json();
            
            if (data.success) {
                sessionStorage.setItem('studentData', JSON.stringify(data.student));
                sessionStorage.setItem('feeConfig', JSON.stringify(data.feeConfig));
                
                // Store credentials for form recovery fetching
                sessionStorage.setItem('student_login', JSON.stringify({
                    admission_roll: data.student.admission_roll,
                    session: credentials.session,
                    unit: credentials.unit
                }));

                // Store temp data if it exists
                if (data.tempSubmission) {
                    sessionStorage.setItem('tempSubmission', JSON.stringify(data.tempSubmission));
                } else {
                    sessionStorage.removeItem('tempSubmission');
                }

                if (data.isRegistered) {
                    navigate('/student-dashboard');
                } else {
                    window.location.href = '/';
                }
            } else {
                setError(data.message || 'Login failed');
            }
        } catch (err) {
            setError('Server connection error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
                <div className="text-center mb-8">
                    <img src="https://i.ibb.co.com/JRhqXQLZ/pust-logo.png" alt="PUST Logo" className="w-20 h-20 mx-auto mb-4 object-contain" />
                    <h1 className="text-2xl font-black text-blue-900 uppercase tracking-tight">Student Login</h1>
                    <p className="text-gray-500 text-sm mt-2 font-medium">Enter your credentials to continue registration</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Applicant ID</label>
                        <input required name="applicant_id" value={credentials.applicant_id} onChange={handleChange}
                            className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-lg transition-all outline-none font-bold text-gray-700"
                            placeholder="Enter your ID" />
                    </div>
                    <div>
                        <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Applicant Password</label>
                        <input required type="password" name="applicant_password" value={credentials.applicant_password} onChange={handleChange}
                            className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-lg transition-all outline-none font-bold text-gray-700"
                            placeholder="••••••••" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Session</label>
                            <select name="session" value={credentials.session} onChange={handleChange}
                                className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-lg transition-all outline-none font-bold text-gray-700">
                                <option value="2025-26">2025-2026</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Unit</label>
                            <select name="unit" value={credentials.unit} onChange={handleChange}
                                className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-lg transition-all outline-none font-bold text-gray-700">
                                <option value="A">A</option>
                                <option value="B">B</option>
                                <option value="C">C</option>
                            </select>
                        </div>
                    </div>

                    {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-bold border-l-4 border-red-500">{error}</div>}

                    <button disabled={loading} type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-lg shadow-blue-200 shadow-lg transition-all transform active:scale-95 uppercase tracking-widest">
                        {loading ? 'Logging in...' : 'Login to Registration'}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    {/* <Link to="/login" className="text-blue-600 font-bold text-sm hover:underline">
                        Admin Login →
                    </Link> */}
                </div>
            </div>
        </div>
    );
};

export default StudentLogin;
