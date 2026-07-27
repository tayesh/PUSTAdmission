import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import GSTFilters from './GSTFilters';
import GSTActions from './GSTActions';
import GSTTable from './GSTTable';
import EligibilityRulesSidebar from './EligibilityRulesSidebar';
import StudentDetailsModal from './StudentDetailsModal';
import JobProgressOverlay from './JobProgressOverlay';

const GSTManagement = () => {
    // Selection State
    const [selectedSession, setSelectedSession] = useState('2025-26');
    const [selectedUnit, setSelectedUnit] = useState('A');
    
    // Data State
    const [results, setResults] = useState([]);
    const [summaryCounts, setSummaryCounts] = useState(null);
    const [rules, setRules] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    
    // UI State
    const [loading, setLoading] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showAlgorithmModal, setShowAlgorithmModal] = useState(false);
    const [expandedDept, setExpandedDept] = useState(null);
    const [modifiedRules, setModifiedRules] = useState({});
    
    // Progress State
    const [progress, setProgress] = useState(0);
    const [progressType, setProgressType] = useState(null);
    const [processedCount, setProcessedCount] = useState(0);
    const [estimatedTime, setEstimatedTime] = useState(null);

    // Initial Load and Filter changes
    useEffect(() => { 
        fetchResults(); 
        fetchRules(); 
        fetchSummary();
    }, [page, search, selectedSession, selectedUnit]);

    const fetchResults = async () => {
        try {
            const url = `${import.meta.env.VITE_API_URL}/gst-results?page=${page}&search=${search}&session=${selectedSession}&unit=${selectedUnit}`;
            const response = await fetch(url, { credentials: 'include' });
            const data = await response.json();
            setResults(data.results || []);
            setTotalPages(data.totalPages || 1);
        } catch (err) { console.error(err); }
    };

    const fetchRules = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/eligibility-rules`, { credentials: 'include' });
            const data = await response.json();
            setRules(data);
        } catch (err) { console.error(err); }
    };

    const fetchSummary = async () => {
        try {
            const url = `${import.meta.env.VITE_API_URL}/gst-results/summary`;
            const response = await fetch(url, { credentials: 'include' });
            const data = await response.json();
            if (data.success) {
                setSummaryCounts(data.summary);
            }
        } catch (err) { console.error(err); }
    };


    const trackJob = (jobId) => {
        const socket = io(`${import.meta.env.VITE_API_URL}`, { withCredentials: true });
        socket.on('connect', () => socket.emit('join-job', jobId));
        socket.on('progress', (data) => {
            setProgress(data.progress);
            setEstimatedTime(data.remainingTime);
            setProcessedCount(data.processed);
        });
        socket.on('completed', () => {
            setLoading(false);
            setProgressType(null);
            alert('Operation successful!');
            setPage(1); 
            fetchResults();
            socket.disconnect();
        });
        socket.on('export-ready', async (data) => {
            try {
                const response = await fetch(data.downloadUrl, { credentials: 'include' });
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `pust_gst_eligibility_${selectedSession}_Unit${selectedUnit}.csv`;
                document.body.appendChild(a);
                a.click();
                setTimeout(() => { window.URL.revokeObjectURL(url); a.remove(); }, 100);
            } catch (err) { window.open(data.downloadUrl, '_blank'); }
            setLoading(false);
            setProgressType(null);
            socket.disconnect();
        });
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const xlsx = await import('xlsx');
        setLoading(true);
        setProgressType('upload');
        setProgress(0);
        setProcessedCount(0);
        
        const reader = new FileReader();
        reader.onload = async (evt) => {
            try {
                const data = evt.target.result;
                const workbook = xlsx.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const jsonData = xlsx.utils.sheet_to_json(sheet);
                
                const jobId = Math.random().toString(36).substring(7);
                const total = jsonData.length;
                const batchSize = 200;
                
                trackJob(jobId);

                for (let i = 0; i < total; i += batchSize) {
                    const chunk = jsonData.slice(i, i + batchSize);
                    const isLast = i + batchSize >= total;
                    
                    await fetch(`${import.meta.env.VITE_API_URL}/upload-gst-batch`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            items: chunk, 
                            jobId, 
                            isLast,
                            session: selectedSession,
                            unit: selectedUnit
                        }),
                        credentials: 'include'
                    });
                    
                    const percent = Math.min(100, Math.round(((i + chunk.length) / total) * 100));
                    setProgress(percent);
                    setProcessedCount(i + chunk.length);
                }
            } catch (err) {
                console.error(err);
                setLoading(false);
                alert('Error processing file');
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleArchUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setLoading(true);
        setProgressType('uploading');
        setProgress(0);
        setProcessedCount(0);

        try {
            const XLSX = await import('xlsx');
            const reader = new FileReader();

            reader.onload = async (evt) => {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                console.log('Arch Data loaded:', data.length, 'rows');

                const response = await fetch(`${import.meta.env.VITE_API_URL}/upload-arch-rolls`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        items: data,
                        session: selectedSession
                    }),
                    credentials: 'include'
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Failed to upload arch rolls');
                }

                const result = await response.json();
                alert(`Successfully uploaded ${result.inserted} eligible Architecture rolls for ${selectedSession}`);
                setLoading(false);
                setProgressType(null);
            };

            reader.readAsBinaryString(file);
        } catch (error) {
            console.error('Arch upload error:', error);
            alert(error.message);
            setLoading(false);
            setProgressType(null);
        }
    };

    const handleExport = async () => {
        setLoading(true);
        setProgressType('export');
        setProgress(0);
        setProcessedCount(0);
        try {
            const url = `${import.meta.env.VITE_API_URL}/export-gst?session=${selectedSession}&unit=${selectedUnit}`;
            const response = await fetch(url, { credentials: 'include' });
            const data = await response.json();
            
            const socketUrl = new URL(import.meta.env.VITE_API_URL).origin;
            console.log(`[Socket] Initializing connection to host: ${socketUrl}`);
            const socket = io(socketUrl, { withCredentials: true });
            socket.on('connect', () => socket.emit('join-job', data.jobId));
            socket.on('progress', (p) => {
                setProgress(p.progress);
                setEstimatedTime(p.remainingTime);
                setProcessedCount(p.processed);
            });
            
            socket.on('export-ready', async (exportData) => {
                try {
                    const res = await fetch(exportData.downloadUrl, { credentials: 'include' });
                    const text = await res.text();
                    
                    const rows = text.split('\n').filter(r => r.trim());
                    const headers = rows[0].split(',');
                    const jsonData = rows.slice(1).map(row => {
                        const matches = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
                        const obj = {};
                        headers.forEach((h, i) => {
                            let val = matches ? matches[i] : '';
                            if (val) val = val.replace(/^"|"$/g, '');
                            obj[h] = val;
                        });

                        // Only return requested columns with specific formatting
                        return {
                            'Roll': obj['Roll'],
                            'Eligible Department Codes': (obj['Eligible_Codes'] || '').split(',').join(', '),
                            'Eligible GST Codes': (obj['Eligible_GST_Codes'] || '').split(',').join(', ')
                        };
                    });

                    const xlsx = await import('xlsx');
                    const ws = xlsx.utils.json_to_sheet(jsonData);
                    
                    const range = xlsx.utils.decode_range(ws['!ref']);
                    for (let R = range.s.r + 1; R <= range.e.r; ++R) {
                        // Formatting the code columns as strings
                        [1, 2].forEach(colIdx => {
                            const cellRef = xlsx.utils.encode_cell({ c: colIdx, r: R }); 
                            if (ws[cellRef]) {
                                ws[cellRef].t = 's';
                                ws[cellRef].z = '@';
                            }
                        });
                    }

                    const wb = xlsx.utils.book_new();
                    xlsx.utils.book_append_sheet(wb, ws, "Eligibility List");
                    xlsx.writeFile(wb, `pust_gst_eligibility_${selectedSession}_Unit${selectedUnit}.xlsx`);
                    
                } catch (err) {
                    console.error("Excel generation failed:", err);
                } finally {
                    setLoading(false);
                    setProgressType(null);
                    socket.disconnect();
                }
            });
        } catch (err) { 
            setLoading(false); 
        }
    };

    const handleDeleteAll = async () => {
        const msg = `This will delete student records for Session: ${selectedSession}, Unit: ${selectedUnit}. Are you sure?`;
        if (window.confirm(msg)) {
            setLoading(true);
            try {
                const url = `${import.meta.env.VITE_API_URL}/gst-results?session=${selectedSession}&unit=${selectedUnit}`;
                await fetch(url, { method: 'DELETE', credentials: 'include' });
                setPage(1);
                await fetchResults();
                alert('Data cleared for selected session/unit.');
            } catch (err) { 
                alert('Error deleting data.');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleGenerateAssignment = async () => {
        const msg = `This will CLEAR all existing assignments and regenerate fresh assignments for ALL units based on current eligibility rules and merit positions. Continue?`;
        if (!window.confirm(msg)) return;
        setLoading(true);
        setProgressType('assignment');
        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/test/generate-balanced-data`,
                { method: 'POST', credentials: 'include' }
            );
            const data = await response.json();
            if (data.success) {
                const summary = data.summary;
                alert(
                    `Assignment complete!\n` +
                    `A Unit: ${summary.A?.assigned || 0} assigned\n` +
                    `B Unit: ${summary.B?.assigned || 0} assigned\n` +
                    `C Unit: ${summary.C?.assigned || 0} assigned\n` +
                    `Total: ${data.total_assigned} students assigned`
                );
            } else {
                alert('Assignment failed. Check console.');
                console.error(data);
            }
        } catch (err) {
            alert('Error generating assignments.');
            console.error(err);
        } finally {
            setLoading(false);
            setProgressType(null);
        }
    };

    const viewStudentDetails = async (roll) => {
        const response = await fetch(
            `${import.meta.env.VITE_API_URL}/gst-results/${roll}?session=${selectedSession}&unit=${selectedUnit}`,
            { credentials: 'include' }
        );
        const data = await response.json();
        setSelectedStudent(data);
        setShowModal(true);
    };

    const handleRuleChange = (deptCode, field, value) => {
        setModifiedRules(prev => {
            const currentDept = prev[deptCode] || rules.find(r => r.code === deptCode);
            return { ...prev, [deptCode]: { ...currentDept, [field]: value } };
        });
    };

    const saveRule = async (deptCode) => {
        const updatedRule = modifiedRules[deptCode];
        if (window.confirm(`Save rules for ${updatedRule.name}?`)) {
            await fetch(`${import.meta.env.VITE_API_URL}/eligibility-rules/${deptCode}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedRule), credentials: 'include' });
            fetchRules();
            setModifiedRules(prev => { const n = { ...prev }; delete n[deptCode]; return n; });
        }
    };

    const seedRules = async () => {
        if (window.confirm("This will reset ALL rules to defaults from department_rules.json. Continue?")) {
            setLoading(true);
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/seed-rules`, { 
                    method: 'POST', 
                    credentials: 'include' 
                });
                const data = await response.json();
                if (data.success) {
                    await fetchRules();
                    alert("Rules re-seeded successfully!");
                }
            } catch (err) {
                console.error(err);
                alert("Failed to seed rules.");
            } finally {
                setLoading(false);
            }
        }
    };

    const getActiveCount = () => {
        if (!summaryCounts || !summaryCounts[selectedSession]) return 0;
        return summaryCounts[selectedSession][selectedUnit] || 0;
    };

    const getRangeText = () => {
        const loadedCount = results.length;
        if (!loadedCount || loadedCount === 0) return '0 - 0';
        const start = (page - 1) * 21 + 1;
        const end = (page - 1) * 21 + loadedCount;
        return `${start.toLocaleString()} - ${end.toLocaleString()}`;
    };

    const totalCount = getActiveCount();
    const rangeText = getRangeText();

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[calc(100vh-200px)]">
            <div className="flex-1 min-w-0">
                <div className="bg-white p-6 rounded-[2rem] shadow-xl shadow-gray-100/50 border border-gray-100 relative overflow-hidden h-full flex flex-col">
                    <JobProgressOverlay 
                        loading={loading} 
                        progressType={progressType} 
                        progress={progress} 
                        processedCount={processedCount} 
                        estimatedTime={estimatedTime} 
                    />

                    <div className="mb-8">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h2 className="text-3xl font-black text-gray-800 uppercase tracking-tighter italic">GST Intake Control</h2>
                        </div>
                        <p className="text-gray-400 font-bold text-xs uppercase tracking-[0.2em] ml-14">Data Lifecycle & Eligibility Orchestration</p>
                    </div>

                    <GSTFilters 
                        selectedSession={selectedSession} 
                        setSelectedSession={setSelectedSession}
                        selectedUnit={selectedUnit}
                        setSelectedUnit={setSelectedUnit}
                    />

                    <div className="flex justify-between items-center bg-gray-50/30 px-6 py-3 rounded-xl border border-gray-100 mb-6">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                                Page {page} of {totalPages}
                            </span>
                            {totalCount > 0 && (
                                <>
                                    <span className="text-gray-300">|</span>
                                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wide">
                                        Showing {rangeText} of {totalCount.toLocaleString()} students
                                    </span>
                                </>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <button 
                                disabled={page === 1 || loading} 
                                onClick={() => setPage(p => p - 1)} 
                                className="px-4 py-1.5 bg-white border-2 border-gray-100 rounded-lg text-[10px] font-black uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 disabled:opacity-30 disabled:hover:border-gray-100 disabled:hover:text-gray-400 transition-all shadow-sm"
                            >
                                Previous
                            </button>
                            <button 
                                disabled={page === totalPages || totalPages === 0 || loading} 
                                onClick={() => setPage(p => p + 1)} 
                                className="px-4 py-1.5 bg-white border-2 border-gray-100 rounded-lg text-[10px] font-black uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 disabled:opacity-30 disabled:hover:border-gray-100 disabled:hover:text-gray-400 transition-all shadow-sm"
                            >
                                Next
                            </button>
                        </div>
                    </div>

                    <GSTActions 
                        handleFileUpload={handleFileUpload}
                        handleArchUpload={handleArchUpload}
                        handleExport={handleExport}
                        handleDeleteAll={handleDeleteAll}
                        handleGenerateAssignment={handleGenerateAssignment}
                        search={search}
                        setSearch={setSearch}
                        loading={loading}
                    />

                    <GSTTable 
                        results={results}
                        totalPages={totalPages}
                        page={page}
                        setPage={setPage}
                        viewStudentDetails={viewStudentDetails}
                        rangeText={rangeText}
                        totalCount={totalCount}
                    />
                </div>
            </div>

            <EligibilityRulesSidebar 
                rules={rules}
                expandedDept={expandedDept}
                setExpandedDept={setExpandedDept}
                modifiedRules={modifiedRules}
                handleRuleChange={handleRuleChange}
                saveRule={saveRule}
                seedRules={seedRules}
                setShowAlgorithmModal={setShowAlgorithmModal}
            />

            {showModal && (
                <StudentDetailsModal 
                    selectedStudent={selectedStudent} 
                    setShowModal={setShowModal} 
                />
            )}

            {/* Institutional Admission Criteria Modal */}
            {showAlgorithmModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[70] animate-in fade-in duration-300">
                    <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-2xl w-full p-10 relative overflow-hidden animate-in zoom-in-95">
                        <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
                        <div className="flex justify-between items-start mb-8">
                            <h3 className="text-3xl font-black text-gray-800 uppercase tracking-tighter">Institutional Criteria</h3>
                            <button onClick={() => setShowAlgorithmModal(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="space-y-8 text-gray-600 leading-relaxed overflow-y-auto max-h-[60vh] pr-4 text-justify scrollbar-hide">
                            <section>
                                <h4 className="font-black text-blue-600 uppercase text-[10px] tracking-[0.3em] mb-3 flex items-center gap-3">
                                    <span className="w-6 h-0.5 bg-blue-600"></span>
                                    Academic Foundation
                                </h4>
                                <p className="text-sm font-bold text-gray-500 italic leading-relaxed">The system assesses academic eligibility by validating HSC, SSC, and overall cumulative grade points against established university standards. Applicants must meet all three benchmarks.</p>
                            </section>
                            <section>
                                <h4 className="font-black text-blue-600 uppercase text-[10px] tracking-[0.3em] mb-3 flex items-center gap-3">
                                    <span className="w-6 h-0.5 bg-blue-600"></span>
                                    Subject Participation
                                </h4>
                                <p className="text-sm font-bold text-gray-500 italic leading-relaxed">Candidates applying for technical or specialized faculties must demonstrate active participation in relevant subject examinations in the GST test.</p>
                            </section>
                            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 italic text-[10px] font-black uppercase text-blue-400 tracking-widest text-center">
                                Standardized institutional validation framework v2.1
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GSTManagement;
