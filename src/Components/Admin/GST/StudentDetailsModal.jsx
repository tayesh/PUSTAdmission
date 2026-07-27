import React from 'react';

const SUBJECT_MAP = {
    '101': 'Bangla', '102': 'Bangla II', '107': 'English', '108': 'English II',
    '174': 'Physics', '175': 'Physics II', '176': 'Chemistry', '177': 'Chemistry II',
    '178': 'Math', '179': 'Math II', '265': 'Biology', '266': 'Biology II',
    '275': 'ICT'
};

const StudentDetailsModal = ({ selectedStudent, setShowModal }) => {
    console.log(selectedStudent);
    const parseSubjects = (lgStr, marksStr) => {
        if (!lgStr || !marksStr) return [];
        const grades = lgStr.split(',').filter(x => x).map(s => s.split(':'));
        const marks = marksStr.split(',').filter(x => x).map(s => s.split(':'));
        return grades.map(([code, grade]) => {
            const mark = marks.find(m => m[0] === code)?.[1] || '--';
            return { code, name: SUBJECT_MAP[code] || `Subject ${code}`, grade, mark };
        });
    };

    if (!selectedStudent) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-300">
            <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-300">
                <div className="sticky top-0 z-10 p-8 border-b border-gray-100 flex justify-between items-center bg-white/95 backdrop-blur-md">
                    <div>
                        <h3 className="text-3xl font-black text-gray-800 uppercase tracking-tighter leading-tight">
                            {selectedStudent.student.name}
                        </h3>
                        <div className="flex items-center gap-4 mt-2">
                            <p className="text-blue-600 font-mono font-black text-lg bg-blue-50 px-3 py-1 rounded-xl">
                                Roll: {selectedStudent.student.admission_roll}
                            </p>
                            <span className="text-gray-200">|</span>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Application Audited</p>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowModal(false)} 
                        className="bg-gray-50 p-4 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all transform hover:rotate-90 active:scale-90 shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-10 space-y-12">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* HSC Full Details */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <span className="w-12 h-1 bg-blue-600 rounded-full"></span>
                                <h4 className="font-black text-blue-600 uppercase text-xs tracking-[0.3em]">Higher Secondary (HSC)</h4>
                            </div>
                            <div className="bg-gray-50/50 p-8 rounded-3xl border border-gray-100 grid grid-cols-2 gap-8 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 -m-4 w-24 h-24 bg-blue-600/5 rounded-full blur-2xl group-hover:bg-blue-600/10 transition-colors"></div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1.5">Board & Year</p>
                                    <p className="font-black text-gray-700 text-sm uppercase">{selectedStudent.student.hsc_board} — {selectedStudent.student.hsc_pass_year}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1.5">Roll & Reg</p>
                                    <p className="font-black text-gray-700 text-sm">{selectedStudent.student.hsc_roll} / {selectedStudent.student.hsc_regi?.toString().slice(0,10)}</p>
                                </div>
                                <div className="col-span-2 flex items-end justify-between pt-4 border-t border-gray-100">
                                    <div>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Obtained GPA</p>
                                        <p className="font-black text-blue-600 text-4xl tracking-tighter">{selectedStudent.student.hsc_gpa}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Total Marks</p>
                                        <p className="font-black text-gray-700 text-2xl tracking-tighter">{selectedStudent.student.hsc_tot_obt} <span className="text-gray-300 font-medium text-lg">/ {selectedStudent.student.hsc_full}</span></p>
                                    </div>
                                </div>
                            </div>
                            <div className="border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-blue-600 text-white font-black uppercase tracking-tighter">
                                        <tr>
                                            <th className="px-5 py-4">Code</th>
                                            <th className="px-5 py-4">Subject Description</th>
                                            <th className="px-5 py-4 text-center">Grade</th>
                                            <th className="px-5 py-4 text-center">Marks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {parseSubjects(selectedStudent.student.hsc_ltrgd, selectedStudent.student.hsc_marks).map(s => (
                                            <tr key={s.code} className="hover:bg-blue-50/50 transition-colors">
                                                <td className="px-5 py-3 font-mono font-bold text-blue-600 bg-blue-50/30">{s.code}</td>
                                                <td className="px-5 py-3 font-bold text-gray-600">{s.name}</td>
                                                <td className="px-5 py-3 text-center font-black text-gray-800">{s.grade}</td>
                                                <td className="px-5 py-3 text-center font-black text-indigo-600">{s.mark}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* SSC Full Details */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-4">
                                <span className="w-12 h-1 bg-green-600 rounded-full"></span>
                                <h4 className="font-black text-green-600 uppercase text-xs tracking-[0.3em]">Secondary (SSC)</h4>
                            </div>
                            <div className="bg-gray-50/50 p-8 rounded-3xl border border-gray-100 grid grid-cols-2 gap-8 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 -m-4 w-24 h-24 bg-green-600/5 rounded-full blur-2xl group-hover:bg-green-600/10 transition-colors"></div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1.5">Board & Year</p>
                                    <p className="font-black text-gray-700 text-sm uppercase">{selectedStudent.student.ssc_board} — {selectedStudent.student.ssc_pass_year}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1.5">Roll & Session</p>
                                    <p className="font-black text-gray-700 text-sm">{selectedStudent.student.ssc_roll} / {selectedStudent.student.ssc_session}</p>
                                </div>
                                <div className="col-span-2 flex items-end justify-between pt-4 border-t border-gray-100">
                                    <div>
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Obtained GPA</p>
                                        <p className="font-black text-green-600 text-4xl tracking-tighter">{selectedStudent.student.ssc_gpa}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Group / Type</p>
                                        <p className="font-black text-gray-700 text-xl tracking-tighter uppercase">{selectedStudent.student.ssc_study_group} <span className="text-gray-300 font-medium">/</span> {selectedStudent.student.ssc_study_type || 'REGULAR'}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
                                <table className="w-full text-xs text-left">
                                    <thead className="bg-green-600 text-white font-black uppercase tracking-tighter">
                                        <tr>
                                            <th className="px-5 py-4">Code</th>
                                            <th className="px-5 py-4">Subject Description</th>
                                            <th className="px-5 py-4 text-center">Letter Grade</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {(selectedStudent.student.ssc_ltrgrd || "").split(',').filter(x => x).map(s => s.split(':')).map(([c, g]) => (
                                            <tr key={c} className="hover:bg-green-50/50 transition-colors">
                                                <td className="px-5 py-3 font-mono font-bold text-green-600 bg-green-50/30">{c}</td>
                                                <td className="px-5 py-3 font-bold text-gray-600">{SUBJECT_MAP[c] || `Subject ${c}`}</td>
                                                <td className="px-5 py-3 text-center font-black text-gray-800">{g}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* GST & Eligibility Banner */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-4">
                        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 transform group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-32 h-32" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h4 className="text-indigo-400 font-black uppercase text-xs tracking-[0.4em] mb-6 flex items-center gap-3">
                                <span className="w-8 h-0.5 bg-indigo-500/30"></span>
                                Unified Admission Performance
                            </h4>
                            <div className="grid grid-cols-3 gap-4">
                                {['PHY','CHEM','MATH','BIO','ENG','TOTAL'].map(m => (
                                    <div key={m} className={`p-4 rounded-[1.5rem] text-center transition-all duration-300 ${m === 'TOTAL' ? 'bg-blue-600 shadow-xl shadow-blue-500/20 ring-2 ring-blue-400/30 scale-105' : 'bg-white/5 border border-white/10 hover:bg-white/10'}`}>
                                        <p className="text-[10px] uppercase font-black text-white/40 mb-1">{m}</p>
                                        <p className="text-2xl font-black tracking-tighter">{selectedStudent.student[m] || '0.0'}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="bg-blue-50/50 p-8 rounded-[2.5rem] border border-blue-100 flex flex-col items-center justify-center relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600/20 group-hover:bg-blue-600 transition-colors"></div>
                            <h4 className="text-blue-600 font-black uppercase text-xs tracking-[0.4em] mb-6 text-center">Eligibility Verification Result</h4>
                            {selectedStudent.eligibleDepts.length > 0 ? (
                                <div className="flex flex-wrap justify-center gap-2">
                                    {selectedStudent.eligibleDepts.map(dept => (
                                        <span key={dept} className="bg-white border border-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm hover:border-blue-300 hover:shadow-md transition-all cursor-default">
                                            {dept}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-4 bg-red-50 px-8 rounded-2xl border border-red-100 animate-bounce">
                                    <p className="text-red-500 font-black uppercase text-sm tracking-[0.2em] leading-none">Status: Ineligible</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDetailsModal;
