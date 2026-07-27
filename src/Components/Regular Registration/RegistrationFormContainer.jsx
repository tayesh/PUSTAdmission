import React, { useState, useEffect } from 'react';

const RegistrationFormContainer = () => {
    const [departments, setDepartments] = useState([]);
    const [selectedDept, setSelectedDept] = useState(null);
    const [selectedFee, setSelectedFee] = useState(null);
    const [formData, setFormData] = useState({
        name: '', fatherNameEn: '', fatherNameBn: '',
        motherNameEn: '', motherNameBn: '',
        roll: '', regNo: '', semester: '', year: ''
    });

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL}/departments`)
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setDepartments(data);
                } else {
                    console.error("Received non-array data:", data);
                    setDepartments([]);
                }
            })
            .catch(err => {
                console.error("Error fetching departments:", err);
                setDepartments([]);
            });
    }, []);

    const handleDeptClick = (dept) => {
        setSelectedDept(dept);
        setSelectedFee(null);
    };

    const handleFeeClick = (feeType) => {
        setSelectedFee(feeType);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const submissionData = {
            department: selectedDept.name,
            feeType: selectedFee,
            feeAmount: selectedDept[selectedFee],
            ...formData
        };
        
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/initiate-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ submissionData })
            });
            const data = await response.json();
            if (data.url) {
                window.location.replace(data.url); // Redirect to SSLCommerz
            } else {
                alert("Failed to initiate payment.");
            }
        } catch (err) {
            console.error("Payment error:", err);
            alert("Error connecting to server.");
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6 text-center">Semester Exam Registration</h1>
            
            <div className="mb-8">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">Select Department</h2>
                <div className="flex flex-wrap gap-4">
                    {departments.map((dept) => (
                        <button key={dept.name} onClick={() => handleDeptClick(dept)}
                            className={`px-4 py-2 border rounded transition-colors ${selectedDept?.name === dept.name ? 'bg-blue-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                        >
                            {dept.name}
                        </button>
                    ))}
                </div>
            </div>

            {selectedDept && (
                <div className="mb-8">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">Select Fee Type for {selectedDept.name}</h2>
                    <div className="flex flex-wrap gap-4">
                        {[
                            { key: 'universityFee', label: 'University Fee' },
                            { key: 'departmentFee', label: 'Department Fee' },
                            { key: 'facultyFee', label: 'Faculty Fee' },
                            { key: 'hallFee', label: 'Hall Fee' }
                        ].map((fee) => (
                            <button key={fee.key} onClick={() => handleFeeClick(fee.key)}
                                className={`px-4 py-2 border rounded transition-colors ${selectedFee === fee.key ? 'bg-green-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                            >
                                {fee.label} (৳{selectedDept[fee.key]})
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {selectedFee && (
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 text-gray-700 border-b pb-2">Registration Form - {selectedFee.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Full Name (English)</label>
                            <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Father's Name (English)</label>
                            <input required type="text" name="fatherNameEn" value={formData.fatherNameEn} onChange={handleInputChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Father's Name (Bangla)</label>
                            <input required type="text" name="fatherNameBn" value={formData.fatherNameBn} onChange={handleInputChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Mother's Name (English)</label>
                            <input required type="text" name="motherNameEn" value={formData.motherNameEn} onChange={handleInputChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Mother's Name (Bangla)</label>
                            <input required type="text" name="motherNameBn" value={formData.motherNameBn} onChange={handleInputChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Roll Number</label>
                            <input required type="text" name="roll" value={formData.roll} onChange={handleInputChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Registration Number</label>
                            <input required type="text" name="regNo" value={formData.regNo} onChange={handleInputChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Semester</label>
                            <select required name="semester" value={formData.semester} onChange={handleInputChange} className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500 bg-white">
                                <option value="">Select Semester</option>
                                <option value="1st">1st</option><option value="2nd">2nd</option><option value="3rd">3rd</option>
                                <option value="4th">4th</option><option value="5th">5th</option><option value="6th">6th</option>
                                <option value="7th">7th</option><option value="8th">8th</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Year</label>
                            <input required type="text" name="year" value={formData.year} onChange={handleInputChange} placeholder="e.g. 2024" className="w-full px-3 py-2 border rounded focus:ring-2 focus:ring-blue-500" />
                        </div>
                        <div className="md:col-span-2 mt-4">
                            <button type="submit" className="w-full bg-blue-700 text-white py-3 rounded font-bold hover:bg-blue-800 transition-colors uppercase tracking-wider">
                                Pay & Register (৳{selectedDept[selectedFee]})
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default RegistrationFormContainer;
