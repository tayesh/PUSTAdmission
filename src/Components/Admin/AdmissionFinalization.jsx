import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const AdmissionFinalization = () => {
    // Hall Config State
    const [hallConfig, setHallConfig] = useState({
        male_hall_1: '', male_hall_2: '', male_ratio_1: 1, male_ratio_2: 3,
        female_hall_1: '', female_hall_2: '', female_ratio_1: 1, female_ratio_2: 4
    });
    const [saveLoading, setSaveLoading] = useState(false);
    const [saveStatus, setSaveStatus] = useState('');
    const [error, setError] = useState('');

    // Final List Upload State
    const [selectedSession, setSelectedSession] = useState('2025-26');
    const [isFinalListUploaded, setIsFinalListUploaded] = useState(false);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [progress, setProgress] = useState(0);

    // Demo Generation State
    const [isGenModalOpen, setIsGenModalOpen] = useState(false);
    const [genProgress, setGenProgress] = useState(0);
    const [genStatus, setGenStatus] = useState('');

    useEffect(() => {
        fetchHallConfig();
    }, []);

    useEffect(() => {
        checkFinalListStatus();
    }, [selectedSession]);

    const checkFinalListStatus = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/final-list-status?session=${selectedSession}`, { credentials: 'include' });
            const data = await response.json();
            setIsFinalListUploaded(data.uploaded);
        } catch (err) {
            console.error('Error checking final list status:', err);
        }
    };

    const fetchHallConfig = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/hall-config`, { credentials: 'include' });
            const data = await response.json();
            if (data) setHallConfig(data);
        } catch (err) {
            console.error('Error fetching hall config:', err);
        }
    };

    const handleHallChange = (e) => {
        const { name, value } = e.target;
        setHallConfig(prev => ({
            ...prev,
            [name]: name.includes('ratio') ? parseInt(value) || 0 : value
        }));
    };

    const saveHallConfig = async (e) => {
        e.preventDefault();
        const r1 = parseInt(hallConfig.male_ratio_1) || 0;
        const r2 = parseInt(hallConfig.male_ratio_2) || 0;
        const r3 = parseInt(hallConfig.female_ratio_1) || 0;
        const r4 = parseInt(hallConfig.female_ratio_2) || 0;

        if (r1 <= 0 || r2 <= 0 || r3 <= 0 || r4 <= 0) {
            alert('All ratio values must be greater than zero.');
            return;
        }
        if (!hallConfig.male_hall_1 || !hallConfig.male_hall_2 ||
            !hallConfig.female_hall_1 || !hallConfig.female_hall_2) {
            alert('All hall names are required.');
            return;
        }

        setSaveLoading(true);
        setSaveStatus('');
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/hall-config`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(hallConfig),
                credentials: 'include'
            });
            if (response.ok) {
                setSaveStatus('success');
                setTimeout(() => setSaveStatus(''), 3000);
            } else {
                setSaveStatus('error');
            }
        } catch (err) {
            setSaveStatus('error');
        } finally {
            setSaveLoading(false);
        }
    };


    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const xlsx = await import('xlsx');
        setUploadLoading(true);
        setProgress(0);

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

                // Socket setup (as backup)
                const socket = io(`${import.meta.env.VITE_API_URL}`, { withCredentials: true });
                socket.on('connect', () => socket.emit('join-job', jobId));
                socket.on('completed', () => {
                    if (uploadLoading) {
                        setUploadLoading(false);
                        alert('Final List uploaded and processed successfully!');
                        checkFinalListStatus();
                        socket.disconnect();
                    }
                });

                // Sequential Batch Upload
                for (let i = 0; i < total; i += batchSize) {
                    const chunk = jsonData.slice(i, i + batchSize);
                    const isLast = i + batchSize >= total;

                    const res = await fetch(`${import.meta.env.VITE_API_URL}/upload-final-list`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            items: chunk,
                            jobId,
                            isLast,
                            session: selectedSession
                        }),
                        credentials: 'include'
                    });

                    if (!res.ok) throw new Error('Batch upload failed');

                    const percent = Math.min(100, Math.round(((i + chunk.length) / total) * 100));
                    setProgress(percent);
                }

                // Fallback: If loop finishes but socket event hasn't arrived
                setTimeout(() => {
                    setUploadLoading(false);
                    checkFinalListStatus();
                    socket.disconnect();
                }, 1500);

            } catch (err) {
                console.error(err);
                setUploadLoading(false);
                alert('Error processing file: ' + err.message);
            }
        };
        reader.readAsBinaryString(file);
    };

    const handleDeleteFinalList = async () => {
        if (!window.confirm(`Are you sure you want to delete the final list for ${selectedSession}? This will reset all student passwords and assignments.`)) return;
        
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/final-list?session=${selectedSession}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            if (response.ok) {
                alert('Final list deleted successfully');
                checkFinalListStatus();
            } else {
                alert('Failed to delete final list');
            }
        } catch (err) {
            console.error(err);
            alert('Error deleting final list');
        }
    };

    const handleDownloadDemo = async () => {
        if (!selectedSession) {
            alert('Please select a session first');
            return;
        }

        const confirmGen = window.confirm(
            "This will perform a merit-based assignment for 840 students across all units and activate their logins in the database with password 'pust1234'. Proceed?"
        );
        
        if (!confirmGen) return;

        setIsGenModalOpen(true);
        setGenProgress(0);
        setGenStatus('Initializing generation job...');
        
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/generate-demo-list?session=${selectedSession}`, {
                credentials: 'include'
            });
            const { jobId } = await response.json();

            const socketUrl = new URL(import.meta.env.VITE_API_URL).origin;
            console.log(`[Socket] Initializing connection to host: ${socketUrl}`);
            const socket = io(socketUrl, { withCredentials: true });
            
            socket.on('connect', () => {
                console.log(`[Socket] Connected successfully. Socket ID: ${socket.id}. Joining job: ${jobId}`);
                socket.emit('join-job', jobId);
            });
            
            socket.on('connect_error', (error) => {
                console.error('[Socket] Connection error:', error);
                setGenStatus(`Connection error: ${error.message}`);
            });

            socket.on('disconnect', (reason) => {
                console.log('[Socket] Disconnected. Reason:', reason);
            });

            socket.on('progress', (data) => {
                console.log('[Socket] Progress received:', data);
                setGenProgress(data.progress);
                setGenStatus(`Assigning student ${data.processed}/840...`);
            });

            socket.on('export-ready', (data) => {
                console.log('[Socket] Export ready. Download URL:', data.downloadUrl);
                setGenProgress(100);
                setGenStatus('Generation complete! Downloading file...');
                window.location.href = data.downloadUrl;
                setTimeout(() => {
                    setIsGenModalOpen(false);
                    socket.disconnect();
                }, 2000);
            });

            socket.on('error', (err) => {
                console.error('[Socket] Received server error:', err);
                alert(`Generation failed: ${err.message}`);
                setIsGenModalOpen(false);
                socket.disconnect();
            });

        } catch (error) {
            console.error('Generation error:', error);
            alert('Failed to start generation');
            setIsGenModalOpen(false);
        }
    };

    return (
        <div className="space-y-8 pb-20">
            {/* Session Selection */}
            <div className="bg-white p-8 rounded-lg shadow-md border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-700">Active Academic Session</h2>
                        <p className="text-xs text-slate-500 mt-1">Changes here affect upload and reset operations below.</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${isFinalListUploaded ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}>
                        {isFinalListUploaded ? '● Final List Active' : '○ Final List Pending'}
                    </div>
                </div>
                <div className="w-64">
                    <select value={selectedSession} onChange={(e) => setSelectedSession(e.target.value)} className="w-full px-4 py-2.5 border rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-500 font-black text-[#003366]">
                        <option value="2025-26">2025-2026</option>
                    </select>
                </div>
            </div>

            {/* Management Actions Card */}
            <div className="bg-slate-50 p-8 rounded-lg shadow-sm border border-slate-200">
                <h2 className="text-2xl font-black mb-6 text-[#003366] flex items-center gap-2">
                    <span className="p-2 bg-blue-100 rounded-lg">⚙</span> 
                    Master List Management
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-slate-800 mb-2">1. Generate Demo Data</h3>
                            <p className="text-xs text-slate-500 mb-4">Creates a demo Excel list with unique passwords for testing student logins.</p>
                        </div>
                        <div className="space-y-2">
                            <button onClick={handleDownloadDemo} className="w-full bg-slate-800 text-white py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-slate-900 transition-colors">
                                Download Demo List
                            </button>
                            <a 
                                href={`${import.meta.env.VITE_API_URL}/download-final-list-template`} 
                                target="_blank" 
                                rel="noreferrer"
                                className="block w-full text-center bg-white border border-slate-300 text-slate-600 py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-slate-50 transition-colors"
                            >
                                Download Template
                            </a>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-slate-800 mb-2">2. Upload Final List</h3>
                            <p className="text-xs text-slate-500 mb-4">Select the Excel file to process and activate student accounts for {selectedSession}.</p>
                        </div>
                        <input 
                            type="file" 
                            id="file-upload" 
                            className="hidden" 
                            accept=".xlsx, .xls" 
                            onChange={handleFileUpload}
                            disabled={uploadLoading}
                        />
                        <label 
                            htmlFor="file-upload" 
                            className={`w-full text-center bg-blue-600 text-white py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-colors cursor-pointer ${uploadLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {uploadLoading ? 'Uploading...' : 'Choose & Upload'}
                        </label>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-red-800 mb-2">3. Reset Assignments</h3>
                            <p className="text-xs text-slate-500 mb-4">Removes all student assignments and passwords for the {selectedSession} session.</p>
                        </div>
                        <button onClick={handleDeleteFinalList} className="w-full bg-red-50 text-red-600 py-2 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-red-100 transition-colors">
                            Delete Final List
                        </button>
                    </div>
                </div>
            </div>

            {/* Hall Configuration Card */}
            <div className="bg-white p-8 rounded-lg shadow-md border border-gray-100">
                <h2 className="text-2xl font-bold mb-6 text-gray-700">Hall Assignment Configuration</h2>
                <form onSubmit={saveHallConfig} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Male Halls */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-blue-600 uppercase tracking-widest border-b pb-2">Male Halls</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hall 1 Name</label>
                                    <input type="text" name="male_hall_1" value={hallConfig.male_hall_1} onChange={handleHallChange} className="w-full px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-blue-500" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ratio (Weight)</label>
                                    <input type="number" name="male_ratio_1" value={hallConfig.male_ratio_1} onChange={handleHallChange} className="w-full px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-blue-500" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hall 2 Name</label>
                                    <input type="text" name="male_hall_2" value={hallConfig.male_hall_2} onChange={handleHallChange} className="w-full px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-blue-500" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ratio (Weight)</label>
                                    <input type="number" name="male_ratio_2" value={hallConfig.male_ratio_2} onChange={handleHallChange} className="w-full px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-blue-500" required />
                                </div>
                            </div>
                            {parseInt(hallConfig.male_ratio_1) > 0 && parseInt(hallConfig.male_ratio_2) > 0 && (
                                <p className="text-xs text-gray-400 font-bold mt-2 italic">
                                    {hallConfig.male_hall_1 || 'Hall 1'} gets {Math.round((parseInt(hallConfig.male_ratio_1) / (parseInt(hallConfig.male_ratio_1) + parseInt(hallConfig.male_ratio_2))) * 100)}% — {hallConfig.male_hall_2 || 'Hall 2'} gets {100 - Math.round((parseInt(hallConfig.male_ratio_1) / (parseInt(hallConfig.male_ratio_1) + parseInt(hallConfig.male_ratio_2))) * 100)}%
                                </p>
                            )}
                        </div>

                        {/* Female Halls */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-pink-600 uppercase tracking-widest border-b pb-2">Female Halls</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hall 1 Name</label>
                                    <input type="text" name="female_hall_1" value={hallConfig.female_hall_1} onChange={handleHallChange} className="w-full px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-pink-500" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ratio (Weight)</label>
                                    <input type="number" name="female_ratio_1" value={hallConfig.female_ratio_1} onChange={handleHallChange} className="w-full px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-pink-500" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hall 2 Name</label>
                                    <input type="text" name="female_hall_2" value={hallConfig.female_hall_2} onChange={handleHallChange} className="w-full px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-pink-500" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ratio (Weight)</label>
                                    <input type="number" name="female_ratio_2" value={hallConfig.female_ratio_2} onChange={handleHallChange} className="w-full px-3 py-2 border rounded text-sm outline-none focus:ring-2 focus:ring-pink-500" required />
                                </div>
                            </div>
                            {parseInt(hallConfig.female_ratio_1) > 0 && parseInt(hallConfig.female_ratio_2) > 0 && (
                                <p className="text-xs text-gray-400 font-bold mt-2 italic">
                                    {hallConfig.female_hall_1 || 'Hall 1'} gets {Math.round((parseInt(hallConfig.female_ratio_1) / (parseInt(hallConfig.female_ratio_1) + parseInt(hallConfig.female_ratio_2))) * 100)}% — {hallConfig.female_hall_2 || 'Hall 2'} gets {100 - Math.round((parseInt(hallConfig.female_ratio_1) / (parseInt(hallConfig.female_ratio_1) + parseInt(hallConfig.female_ratio_2))) * 100)}%
                                </p>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded text-xs font-bold border-l-4 border-red-500">
                            ⚠ {error}
                        </div>
                    )}

                    <div className="flex items-center gap-4 border-t pt-6">
                        <button type="submit" disabled={saveLoading} className="bg-blue-600 text-white px-8 py-2.5 rounded font-bold hover:bg-blue-700 transition-colors shadow-md uppercase tracking-wider text-sm disabled:opacity-50">
                            {saveLoading ? 'Saving...' : 'Save Configuration'}
                        </button>
                        {saveStatus === 'success' && <span className="text-green-600 font-bold text-sm">✓ Config Updated</span>}
                        {saveStatus === 'error' && <span className="text-red-600 font-bold text-sm">⚠ Error saving config</span>}
                    </div>
                </form>
            </div>

            {uploadLoading && (
                <div className="fixed bottom-10 right-10 w-96 bg-white p-6 rounded-2xl shadow-2xl border border-blue-100 z-50 animate-bounce">
                    <div className="flex justify-between text-xs font-black uppercase text-blue-600 tracking-widest mb-3">
                        <span>Syncing Final List</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            )}
            {isGenModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                            <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">Generating Demo List</h3>
                            <p className="text-slate-500 font-bold text-sm mb-8">{genStatus}</p>
                            
                            <div className="relative pt-1">
                                <div className="flex mb-2 items-center justify-between">
                                    <div>
                                        <span className="text-xs font-black inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-100">
                                            Overall Progress
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs font-black inline-block text-blue-600">
                                            {genProgress}%
                                        </span>
                                    </div>
                                </div>
                                <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-blue-100">
                                    <div style={{ width: `${genProgress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600 transition-all duration-500"></div>
                                </div>
                            </div>

                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-6">
                                Do not close this tab or refresh the page
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdmissionFinalization;
