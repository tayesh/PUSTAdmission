import React, { useState, useEffect } from 'react';
import ImageCropperModal from './ImageCropperModal';

const PUST_DEPT_CODES = {
  "302": "01", "303": "02", "304": "03", "305": "04", "306": "05",
  "307": "06", "308": "07", "309": "08", "310": "09", "311": "10",
  "312": "11", "313": "12", "314": "13", "315": "14", "316": "15",
  "317": "16", "318": "17", "319": "18", "320": "19", "321": "20",
  "322": "21"
};

const AdmissionRegistrationForm = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [studentData, setStudentData] = useState(null);
    const [feeConfig, setFeeConfig] = useState(null);
    const [sessionChecked, setSessionChecked] = useState(false);

    // Cropper State
    const [cropper, setCropper] = useState({
        show: false,
        image: null,
        aspect: 1,
        type: '', // 'photo' or 'signature'
        title: ''
    });

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [pendingPayload, setPendingPayload] = useState(null);

    // Uncommon Fields (User Input)
    const [formData, setFormData] = useState({
        nameBn: '',
        dob: '',
        mobile: '',
        fatherPhone: '',
        fatherOccupation: '',
        motherOccupation: '',
        familyIncome: '',
        nationality: 'Bangladeshi',
        homeDistrict: '',
        maritalStatus: '',
        religion: '',
        bloodGroup: '',
        quota: 'General',
        scoutBncc: 'No',
        // Guardian & Address
        guardianName: '',
        guardianRelation: '',
        guardianMobile: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        permanentAddress: '',
        presentAddress: '',
        guardianAddress: '',
        medicalInfo: ''
    });

    const [signature, setSignature] = useState(null);
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [photoBase64, setPhotoBase64] = useState('');
    const [sigBase64, setSigBase64] = useState('');

    const formatDate = (val) => {
        if (!val || String(val).toUpperCase() === 'NULL') return '';
        
        console.log(`Formatting Date: "${val}" (Type: ${typeof val})`);

        // Handle Excel Serial Dates (e.g. 38839)
        const num = Number(val);
        if (!isNaN(num) && num > 20000 && num < 60000) {
            const date = new Date(Math.round((num - 25569) * 86400 * 1000));
            try {
                const res = date.toISOString().split('T')[0];
                console.log(`Excel converted to: ${res}`);
                return res;
            } catch (e) {
                console.error("Date conversion failed", e);
            }
        }

        // Handle ISO/Standard strings
        try {
            const date = new Date(val);
            if (!isNaN(date.getTime())) {
                const res = date.toISOString().split('T')[0];
                return res;
            }
        } catch (e) {}
        
        return val;
    };

    useEffect(() => {
        const stored = sessionStorage.getItem('studentData');
        const storedFee = sessionStorage.getItem('feeConfig');
        const studentLogin = sessionStorage.getItem('student_login');
        const localTemp = sessionStorage.getItem('tempSubmission');
        
        if (!stored) {
            window.location.href = '/student-login';
            return;
        }
        
        try {
            const parsed = JSON.parse(stored);
            setStudentData(parsed);
            if (storedFee) setFeeConfig(JSON.parse(storedFee));
            
            const cleanValue = (val) => (String(val || '').toUpperCase() === 'NULL' ? '' : val);

            // Initial pre-fill from studentData (GST results)
            setFormData(prev => ({
                ...prev,
                mobile: cleanValue(parsed.mobile) || '',
                fatherPhone: cleanValue(parsed.fatherPhone) || '',
                dob: formatDate(parsed.dob)
            }));

            // Secondary pre-fill from temp_submissions (Recovery)
            const mapTempToForm = (tempData) => {
                if (!tempData) return {};
                return {
                    nameBn: tempData.name_bn || '',
                    mobile: tempData.mobile || '',
                    fatherPhone: tempData.father_phone || '',
                    fatherOccupation: tempData.father_occupation || '',
                    motherOccupation: tempData.mother_occupation || '',
                    familyIncome: tempData.family_income || '',
                    homeDistrict: tempData.home_district || '',
                    maritalStatus: tempData.marital_status || '',
                    religion: tempData.religion || '',
                    bloodGroup: tempData.blood_group || '',
                    scoutBncc: tempData.bncc_rover || '',
                    guardianName: tempData.guardian_name || '',
                    guardianRelation: tempData.guardian_relation || '',
                    guardianMobile: tempData.guardian_mobile || '',
                    emergencyContactName: tempData.emergency_contact_name || '',
                    emergencyContactPhone: tempData.emergency_contact_phone || '',
                    permanentAddress: tempData.permanent_address || '',
                    presentAddress: tempData.present_address || '',
                    guardianAddress: tempData.guardian_address || '',
                    medicalInfo: tempData.medical_info || '',
                    dob: formatDate(tempData.dob)
                };
            };

            const getImageUrl = (url) => {
                if (!url) return '';
                if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) return url;
                return `${import.meta.env.VITE_API_URL}${url}`;
            };

            if (localTemp) {
                const tempData = JSON.parse(localTemp);
                console.log("Recovering from local storage tempSubmission:", tempData);
                setFormData(prev => ({ ...prev, ...mapTempToForm(tempData) }));
                if (tempData.photo_url) setPhotoBase64(getImageUrl(tempData.photo_url));
                if (tempData.signature_url) setSigBase64(getImageUrl(tempData.signature_url));
            } else if (studentLogin) {
                const loginData = JSON.parse(studentLogin);
                console.log("Fetching temp data from server for:", loginData);
                fetch(`${import.meta.env.VITE_API_URL}/student-temp-submission?roll=${loginData.admission_roll}&session=${loginData.session}&unit=${loginData.unit}`, {
                    credentials: 'include' // Required to send the student_token cookie
                })
                    .then(res => res.ok ? res.json() : null)
                    .then(tempData => {
                        if (tempData) {
                            console.log("Recovered from server temp_submissions:", tempData);
                            setFormData(prev => ({ ...prev, ...mapTempToForm(tempData) }));
                            if (tempData.photo_url) setPhotoBase64(getImageUrl(tempData.photo_url));
                            if (tempData.signature_url) setSigBase64(getImageUrl(tempData.signature_url));
                        }
                    })
                    .catch(err => console.error("Temp data recovery failed:", err));
            }

            setSessionChecked(true);
        } catch (e) {
            console.error("Init error:", e);
            sessionStorage.removeItem('studentData');
            window.location.href = '/student-login';
        }
    }, []);

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                setError('Source file size must be less than 2MB');
                e.target.value = null;
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setCropper({
                    show: true,
                    image: reader.result,
                    aspect: 3.75, // Signature Ratio (300:80)
                    type: 'signature',
                    title: 'Crop Signature (300x80 Ratio)'
                });
            };
            reader.readAsDataURL(file);
            e.target.value = null; // Clear input to allow re-selection
        }
    };

    const handleProfilePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                setError('Source file size must be less than 2MB');
                e.target.value = null;
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setCropper({
                    show: true,
                    image: reader.result,
                    aspect: 1, // Photo Ratio (Square)
                    type: 'photo',
                    title: 'Crop Profile Photo (1:1 Ratio)'
                });
            };
            reader.readAsDataURL(file);
            e.target.value = null;
        }
    };

    const handleCropComplete = (croppedBase64) => {
        if (cropper.type === 'photo') {
            setPhotoBase64(croppedBase64);
            setProfilePhoto({ name: 'cropped_photo.png' }); // Placeholder for UI
        } else {
            setSigBase64(croppedBase64);
            setSignature({ name: 'cropped_signature.png' });
        }
        setCropper({ ...cropper, show: false });
        setError('');
    };

    const handleCropCancel = () => {
        setCropper({ ...cropper, show: false });
    };

    const executePayment = async (method) => {
        if (!pendingPayload) return;
        setShowPaymentModal(false);
        setLoading(true);
        setError('');
        try {
            const finalPayload = {
                ...pendingPayload,
                paymentMethod: method
            };
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/initiate-student-payment`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(finalPayload),
                }
            );
            const data = await response.json();
            if (data.url) {
                if (method === 'offline') {
                    window.location.href = data.url;
                } else {
                    sessionStorage.setItem('pendingTranId', data.tranId || '');
                    window.location.href = data.url;
                }
            } else {
                setError(data.message || 'Payment initiation failed.');
            }
        } catch (err) {
            setError('Connection error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("--- SUBMIT DEBUG ---");
        console.log("Emergency Name in state:", formData.emergencyContactName);
        console.log("Emergency Phone in state:", formData.emergencyContactPhone);

        if (!studentData) {
            setError('Session expired. Please login again.');
            return;
        }
        if (!photoBase64) {
            setError('Please upload your profile photo.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            console.log("Submitting Payload with formData:", formData);
            const payload = {
                formData: {
                    // Identity from studentData
                    applicant_id: studentData.applicant_id,
                    admission_roll: studentData.admission_roll,
                    name: studentData.name,
                    fname: studentData.fname,
                    mname: studentData.mname,
                    gender: studentData.gender,
                    dob: formData.dob,
                    dept_code: studentData.dept_code,
                    dept_name: studentData.dept_name,
                    hall_name: studentData.hall_name,
                    unit: studentData.unit,
                    hsc_gpa: studentData.hsc_gpa,
                    hsc_roll: studentData.hsc_roll,
                    hsc_regi: studentData.hsc_regi,
                    hsc_board: studentData.hsc_board,
                    hsc_pass_year: studentData.hsc_pass_year,
                    hsc_study_group: studentData.hsc_study_group,
                    ssc_gpa: studentData.ssc_gpa,
                    ssc_roll: studentData.ssc_roll,
                    ssc_regi: studentData.ssc_regi,
                    ssc_board: studentData.ssc_board,
                    ssc_pass_year: studentData.ssc_pass_year,
                    ssc_study_group: studentData.ssc_study_group,
                    'Merit Position': studentData['Merit Position'],
                    TOTAL: studentData.TOTAL,
                    // User input fields
                    name_bn: formData.nameBn,
                    mobile: formData.mobile,
                    father_phone: formData.fatherPhone,
                    father_occupation: formData.fatherOccupation,
                    mother_occupation: formData.motherOccupation,
                    family_income: formData.familyIncome,
                    nationality: formData.nationality,
                    home_district: formData.homeDistrict,
                    marital_status: formData.maritalStatus,
                    religion: formData.religion,
                    blood_group: formData.bloodGroup,
                    bncc_rover: formData.scoutBncc,
                    guardian_name: formData.guardianName,
                    guardian_relation: formData.guardianRelation,
                    guardian_mobile: formData.guardianMobile,
                    guardian_address: formData.guardianAddress,
                    emergency_contact_name: formData.emergencyContactName,
                    emergency_contact_phone: formData.emergencyContactPhone,
                    permanent_address: formData.permanentAddress,
                    present_address: formData.presentAddress,
                    medical_info: formData.medicalInfo,
                    // Attached Media
                    photo_url: photoBase64,
                    signature_url: sigBase64
                },
                session: studentData.session,
                unit: studentData.unit,
                paymentType: 'registration' // This initiates the Stage 1: Admission Fee
            };

            setPendingPayload(payload);
            setShowPaymentModal(true);
            setLoading(false);
        } catch (err) {
            setError('Connection error. Please try again.');
            setLoading(false);
        }
    };

    const copyAddress = () => {
        setFormData({ ...formData, presentAddress: formData.permanentAddress });
    };

    const fillTestData = () => {
        const isMale = studentData?.gender?.toUpperCase() === 'MALE';
        const randomNames = isMale 
            ? ['Rahim Uddin', 'Karim Ahmed', 'Ashiqur Rahman', 'MD. Sakib', 'Jubayer Hossain']
            : ['Sultana Razia', 'Nusrat Jahan', 'Fatema Khatun', 'Mst. Mim', 'Sadia Afrin'];
        
        const randomNameBn = isMale ? 'মোঃ আব্দুর রহমান' : 'মোসাম্মাৎ ফাতেমা খাতুন';
        
        const occupations = ['Teacher', 'Doctor', 'Farmer', 'Business', 'Engineer'];
        const districts = ['Pabna', 'Dhaka', 'Rajshahi', 'Bogura', 'Sirajganj'];
        const religions = ['Islam', 'Hinduism', 'Buddhism', 'Christianity'];
        
        setFormData({
            ...formData,
            mobile: formData.mobile || '017' + Math.floor(10000000 + Math.random() * 90000000),
            nameBn: randomNameBn,
            dob: '2005-01-01',
            fatherOccupation: occupations[Math.floor(Math.random() * occupations.length)],
            motherOccupation: 'Housewife',
            familyIncome: Math.floor(Math.random() * 500000) + 100000,
            homeDistrict: districts[Math.floor(Math.random() * districts.length)],
            maritalStatus: 'Single',
            religion: religions[Math.floor(Math.random() * religions.length)],
            bloodGroup: ['A+', 'B+', 'O+', 'AB+'][Math.floor(Math.random() * 4)],
            quota: 'General',
            scoutBncc: Math.random() > 0.5 ? 'Yes' : 'No',
            guardianName: randomNames[Math.floor(Math.random() * randomNames.length)],
            guardianRelation: isMale ? 'Uncle' : 'Father',
            guardianMobile: '01712' + Math.floor(100000 + Math.random() * 900000),
            emergencyContactName: 'Local Guardian',
            emergencyContactPhone: '01812' + Math.floor(100000 + Math.random() * 900000),
            permanentAddress: 'Village: Test, Post: Test, Dist: Test',
            presentAddress: 'Village: Test, Post: Test, Dist: Test',
            guardianAddress: 'Same as student',
            medicalInfo: 'No major issues'
        });
        
        // Mock files for testing
        setProfilePhoto({ name: isMale ? 'male_photo.jpg' : 'female_photo.jpg', size: 102400, type: 'image/jpeg' });
        setSignature({ name: 'test_signature.png', size: 51200, type: 'image/png' });
    };

    const getTierAmount = (deptCode) => {
        const code = String(deptCode || '').trim();
        const tier2Codes = ['305', '309', '311', '316', '319', '320', '321', '322'];
        const isTier2 = tier2Codes.includes(code);
        const hasPrimaryCredit = studentData?.has_primary_credit !== false;
        if (!hasPrimaryCredit) {
            return isTier2 ? 16500 : 17000;
        }
        return isTier2 ? 11500 : 12000;
    };

    if (!sessionChecked || !studentData) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-500 font-bold text-sm uppercase tracking-widest">Loading your profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-blue-900 p-6 text-white flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <img src="https://i.ibb.co.com/JRhqXQLZ/pust-logo.png" alt="PUST Logo" className="w-12 h-12 object-contain bg-white p-1.5 rounded-full shadow-inner" />
                        <div>
                            <h2 className="text-xl font-black uppercase tracking-tighter">Student Registration Form</h2>
                            <p className="text-blue-300 text-xs font-bold uppercase tracking-widest mt-1">Academic Session: 2025-2026</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <button type="button" onClick={fillTestData} 
                            className="bg-yellow-500 hover:bg-yellow-600 text-blue-900 px-3 py-1.5 rounded text-[10px] font-black tracking-widest uppercase transition-colors">
                            ⚡ Fill Test Data
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                sessionStorage.removeItem('studentData');
                                window.location.href = '/student-login';
                            }}
                            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded text-[10px] font-black tracking-widest uppercase transition-colors">
                            Logout
                        </button>
                        <span className="bg-blue-800 px-3 py-1 rounded text-[10px] font-black tracking-widest border border-blue-700">VERIFIED STATUS</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    {/* Section 01: Academic Profile */}
                    <div className="mb-10">
                        <h3 className="text-blue-600 font-black text-sm uppercase tracking-widest mb-6 border-b-2 border-blue-50 pb-2 flex items-center">
                            <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center mr-3 text-[10px]">01</span>
                            Academic Profile (Read Only)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-blue-50/30 p-6 rounded-xl border border-blue-100">
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Full Name (English)</p>
                                <p className="font-bold text-gray-800">{studentData.name}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Admission Roll</p>
                                <p className="font-bold text-gray-800">{studentData.admission_roll}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Merit Position</p>
                                <p className="font-black text-blue-600">#{studentData['Merit Position']}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Father's Name</p>
                                <p className="font-bold text-gray-800">{studentData.fname}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Mother's Name</p>
                                <p className="font-bold text-gray-800">{studentData.mname}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">HSC GPA</p>
                                <p className="font-bold text-gray-800">{studentData.hsc_gpa}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">SSC GPA</p>
                                <p className="font-bold text-gray-800">{studentData.ssc_gpa}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Gender</p>
                                <p className="font-bold text-gray-800 uppercase">{studentData.gender}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Assigned Subject</p>
                                <p className="font-black text-blue-700">{studentData.dept_name}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Department Code</p>
                                <p className="font-bold text-gray-800">{PUST_DEPT_CODES[studentData.dept_code] || studentData.dept_code}</p>
                            </div>
                        </div>
                    </div>

                    {/* Section 02: Personal & Social */}
                    <div className="mb-10">
                        <h3 className="text-blue-600 font-black text-sm uppercase tracking-widest mb-6 border-b-2 border-blue-50 pb-2 flex items-center">
                            <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center mr-3 text-[10px]">02</span>
                            Personal & Social Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Name (Bangla)</label>
                                <input required name="nameBn" value={formData.nameBn} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="বাংলায় নাম লিখুন" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Mobile Number</label>
                                <input required type="tel" name="mobile" value={formData.mobile} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="017XXXXXXXX" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Father's Phone</label>
                                <input required type="tel" name="fatherPhone" value={formData.fatherPhone} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="01XXXXXXXXX" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Date of Birth</label>
                                <input required type="date" name="dob" value={formData.dob} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Father's Occupation</label>
                                <input required name="fatherOccupation" value={formData.fatherOccupation} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Mother's Occupation</label>
                                <input required name="motherOccupation" value={formData.motherOccupation} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Yearly Family Income</label>
                                <input required type="number" name="familyIncome" value={formData.familyIncome} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Taka" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Home District</label>
                                <input required name="homeDistrict" value={formData.homeDistrict} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Nationality</label>
                                <input readOnly name="nationality" value={formData.nationality}
                                    className="w-full px-4 py-2 border rounded-lg bg-gray-50 text-gray-500 font-bold" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Marital Status</label>
                                <select required name="maritalStatus" value={formData.maritalStatus} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-bold">
                                    <option value="">Select</option>
                                    <option value="Single">Single</option>
                                    <option value="Married">Married</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Religion</label>
                                <select required name="religion" value={formData.religion} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-bold">
                                    <option value="">Select</option>
                                    <option value="Islam">Islam</option>
                                    <option value="Hinduism">Hinduism</option>
                                    <option value="Buddhism">Buddhism</option>
                                    <option value="Christianity">Christianity</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Blood Group</label>
                                <select required name="bloodGroup" value={formData.bloodGroup} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-bold">
                                    <option value="">Select</option>
                                    <option value="A+">A+</option>
                                    <option value="A-">A-</option>
                                    <option value="B+">B+</option>
                                    <option value="B-">B-</option>
                                    <option value="O+">O+</option>
                                    <option value="O-">O-</option>
                                    <option value="AB+">AB+</option>
                                    <option value="AB-">AB-</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Quota</label>
                                <select required name="quota" value={formData.quota} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-bold">
                                    <option value="General">General</option>
                                    <option value="FF">Freedom Fighter</option>
                                    <option value="Tribal">Tribal</option>
                                    <option value="Disabled">Disabled</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">BNCC/Rover Scout</label>
                                <select required name="scoutBncc" value={formData.scoutBncc} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-bold">
                                    <option value="No">No</option>
                                    <option value="Yes">Yes</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section 03: Guardian & Address */}
                    <div className="mb-10">
                        <h3 className="text-blue-600 font-black text-sm uppercase tracking-widest mb-6 border-b-2 border-blue-50 pb-2 flex items-center">
                            <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center mr-3 text-[10px]">03</span>
                            Guardian & Address Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Local Guardian Name</label>
                                <input required name="guardianName" value={formData.guardianName} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Relation with Guardian</label>
                                <input required name="guardianRelation" value={formData.guardianRelation} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Guardian Mobile No</label>
                                <input required name="guardianMobile" value={formData.guardianMobile} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Emergency Contact Name</label>
                                <input required name="emergencyContactName" value={formData.emergencyContactName} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Name" />
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Emergency Contact Phone</label>
                                <input required name="emergencyContactPhone" value={formData.emergencyContactPhone} onChange={handleFormChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Phone" />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Permanent Address</label>
                                <textarea required name="permanentAddress" value={formData.permanentAddress} onChange={handleFormChange} rows="3"
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"></textarea>
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest">Present Address</label>
                                    <button type="button" onClick={copyAddress} className="text-[9px] bg-gray-100 px-2 py-0.5 rounded font-black hover:bg-gray-200 uppercase tracking-tighter">Same as Permanent</button>
                                </div>
                                <textarea required name="presentAddress" value={formData.presentAddress} onChange={handleFormChange} rows="3"
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"></textarea>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Local Guardian Address</label>
                                <textarea required name="guardianAddress" value={formData.guardianAddress} onChange={handleFormChange} rows="2"
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"></textarea>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Medical Information</label>
                                <textarea name="medicalInfo" value={formData.medicalInfo} onChange={handleFormChange} rows="2"
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" placeholder="Optional"></textarea>
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Upload Profile Photo</label>
                                <div className="flex items-center gap-4">
                                    <input required={!photoBase64} type="file" accept="image/*" onChange={handleProfilePhotoChange}
                                        className="flex-1 px-4 py-2 border border-dashed border-gray-300 rounded-lg bg-gray-50 text-xs font-bold file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-green-600 file:text-white hover:file:bg-green-700 cursor-pointer" />
                                    {photoBase64 && (
                                        <div className="relative group">
                                            <img src={photoBase64} alt="Profile Preview" className="w-10 h-10 rounded-lg object-cover border-2 border-green-500" />
                                            <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[8px] px-1 rounded font-black">RECOVERED</span>
                                        </div>
                                    )}
                                </div>
                                {profilePhoto && <p className="text-[9px] text-green-600 mt-1 font-bold">Selected: {profilePhoto.name}</p>}
                            </div>
                            <div>
                                <label className="block text-[10px] text-gray-400 font-black uppercase tracking-widest mb-2">Upload Signature</label>
                                <div className="flex items-center gap-4">
                                    <input required={!sigBase64} type="file" accept="image/*" onChange={handleFileChange}
                                        className="flex-1 px-4 py-2 border border-dashed border-gray-300 rounded-lg bg-gray-50 text-xs font-bold file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer" />
                                    {sigBase64 && (
                                        <div className="relative group">
                                            <img src={sigBase64} alt="Signature Preview" className="w-10 h-10 rounded-lg object-contain bg-white border-2 border-blue-500" />
                                            <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-[8px] px-1 rounded font-black">RECOVERED</span>
                                        </div>
                                    )}
                                </div>
                                {signature && <p className="text-[9px] text-blue-600 mt-1 font-bold">Selected: {signature.name}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Section 04: Previous Academic Record */}
                    <div className="mb-10">
                        <h3 className="text-blue-600 font-black text-sm uppercase tracking-widest mb-6 border-b-2 border-blue-50 pb-2 flex items-center">
                            <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center mr-3 text-[10px]">04</span>
                            Previous Academic Record (Read Only)
                        </h3>
                        <div className="overflow-x-auto border border-gray-100 rounded-xl">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50">
                                        <th className="px-4 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Exam</th>
                                        <th className="px-4 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Group</th>
                                        <th className="px-4 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Roll No</th>
                                        <th className="px-4 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Reg No</th>
                                        <th className="px-4 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">GPA</th>
                                        <th className="px-4 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Board</th>
                                        <th className="px-4 py-3 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Year</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    <tr className="hover:bg-blue-50/30 transition-colors">
                                        <td className="px-4 py-4 text-xs font-black text-blue-900 uppercase">SSC/Eq.</td>
                                        <td className="px-4 py-4 text-xs font-bold text-gray-700">{studentData.ssc_study_group}</td>
                                        <td className="px-4 py-4 text-xs font-mono font-bold text-gray-700">{studentData.ssc_roll}</td>
                                        <td className="px-4 py-4 text-xs font-mono font-bold text-gray-700">{studentData.ssc_regi}</td>
                                        <td className="px-4 py-4 text-xs font-black text-blue-600">{studentData.ssc_gpa}</td>
                                        <td className="px-4 py-4 text-xs font-bold text-gray-700">{studentData.ssc_board}</td>
                                        <td className="px-4 py-4 text-xs font-bold text-gray-700">{studentData.ssc_pass_year}</td>
                                    </tr>
                                    <tr className="hover:bg-blue-50/30 transition-colors">
                                        <td className="px-4 py-4 text-xs font-black text-blue-900 uppercase">HSC/Eq.</td>
                                        <td className="px-4 py-4 text-xs font-bold text-gray-700">{studentData.hsc_study_group}</td>
                                        <td className="px-4 py-4 text-xs font-mono font-bold text-gray-700">{studentData.hsc_roll}</td>
                                        <td className="px-4 py-4 text-xs font-mono font-bold text-gray-700">{studentData.hsc_regi}</td>
                                        <td className="px-4 py-4 text-xs font-black text-blue-600">{studentData.hsc_gpa}</td>
                                        <td className="px-4 py-4 text-xs font-bold text-gray-700">{studentData.hsc_board}</td>
                                        <td className="px-4 py-4 text-xs font-bold text-gray-700">{studentData.hsc_pass_year}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Section 05: Fee Breakdown */}
                    {feeConfig && (
                        <div className="mb-10">
                            <h3 className="text-blue-600 font-black text-sm uppercase tracking-widest mb-6 border-b-2 border-blue-50 pb-2 flex items-center">
                                <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center mr-3 text-[10px]">05</span>
                                Admission Fee Breakdown
                            </h3>
                            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 max-w-2xl mx-auto">
                                <div className="space-y-4">
                                    <BreakdownItem label="University Fee" value={feeConfig.breakdown.university} />
                                    <BreakdownItem label="Syllabus & Research" value={feeConfig.breakdown.syllabus} />
                                    <BreakdownItem label="Faculty Fee" value={feeConfig.breakdown.faculty} />
                                    <BreakdownItem label="Hall Development" value={feeConfig.breakdown.hall} />
                                    <BreakdownItem label="Miscellaneous" value={feeConfig.breakdown.misc} />
                                    
                                    <div className="pt-4 border-t border-dashed border-gray-300">
                                        {studentData?.has_primary_credit !== false ? (
                                            <>
                                                <div className="flex justify-between items-center mb-2">
                                                    <p className="text-xs font-black uppercase text-gray-800">Gross Total Admission Fee</p>
                                                    <p className="font-black text-gray-800">৳{feeConfig.total}</p>
                                                </div>
                                                <div className="flex justify-between items-center text-red-600 font-bold">
                                                    <p className="text-[10px] font-black uppercase tracking-tight">GST Primary Fee (Paid)</p>
                                                    <p className="">-৳5,000</p>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className="flex justify-between items-center text-blue-700 font-bold mb-2">
                                                    <p className="text-[10px] font-black uppercase tracking-tight">Primary Admission Fee (Included)</p>
                                                    <p className="">৳5,000</p>
                                                </div>
                                                <div className="flex justify-between items-center mb-2">
                                                    <p className="text-xs font-black uppercase text-gray-800">Gross Total Admission Fee</p>
                                                    <p className="font-black text-gray-800">৳{feeConfig.total}</p>
                                                </div>
                                            </>
                                        )}
                                        <div className="flex justify-between items-center mt-4 bg-blue-600 p-4 rounded-xl text-white shadow-lg shadow-blue-100">
                                            <p className="text-xs font-black uppercase">Net Payable Amount</p>
                                            <p className="text-2xl font-black">৳{studentData?.has_primary_credit === false ? feeConfig.total : (feeConfig.total - 5000)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-black py-5 rounded-xl shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 uppercase tracking-widest">
                        {loading ? 'Redirecting to Payment...' : `Proceed to Registration & Payment — ৳${feeConfig ? (studentData?.has_primary_credit === false ? feeConfig.total : feeConfig.total - 5000) : getTierAmount(studentData?.dept_code)}`}
                    </button>
                    {error && (
                        <div className="mt-4 bg-red-50 text-red-600 p-3 rounded-lg text-sm font-bold border-l-4 border-red-500">
                            {error}
                        </div>
                    )}
                </form>
            </div>
            
            {cropper.show && (
                <ImageCropperModal
                    image={cropper.image}
                    aspect={cropper.aspect}
                    title={cropper.title}
                    onCropComplete={handleCropComplete}
                    onCancel={handleCropCancel}
                />
            )}

            {showPaymentModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-black text-gray-900 tracking-tight">Select Payment Method</h3>
                            <p className="text-sm text-gray-500 mt-2">Choose how you want to pay your admission fees.</p>
                        </div>
                        <div className="space-y-4">
                            <button
                                onClick={() => executePayment('online')}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Pay Online (Instant Activation)
                            </button>
                            <button
                                onClick={() => executePayment('offline')}
                                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3.5 px-4 rounded-xl transition-all duration-200 border border-gray-200 flex items-center justify-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                                Pay Offline (Bank Counter Deposit)
                            </button>
                            <button
                                onClick={() => {
                                    setShowPaymentModal(false);
                                    setPendingPayload(null);
                                }}
                                className="w-full text-center text-xs text-gray-400 hover:text-gray-600 font-semibold py-2 transition-colors mt-2"
                            >
                                Cancel & Review Form
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {loading && (
                <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-50 transition-all">
                    <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl border border-gray-100 text-center animate-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2 uppercase">Processing Registration</h3>
                        <p className="text-sm text-slate-500 leading-relaxed mb-6">
                            Uploading your profile details, photo, and signature, and preparing your SSLCommerz checkout session.
                        </p>
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex gap-3 items-start text-left">
                            <span className="text-red-500 font-bold flex-shrink-0">⚠️</span>
                            <p className="text-xs text-red-800 font-semibold leading-relaxed">
                                <strong>CRITICAL:</strong> Do NOT close this tab, refresh the browser, or click the back button. It may take up to 10 seconds to upload files depending on your network.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const BreakdownItem = ({ label, value }) => (
    <div className="flex justify-between items-center">
        <p className="text-[11px] text-gray-500 font-black uppercase tracking-tight">{label}</p>
        <p className="font-black text-gray-800 tracking-tight">৳{value}</p>
    </div>
);

export default AdmissionRegistrationForm;
