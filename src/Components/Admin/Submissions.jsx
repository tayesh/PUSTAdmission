import React, { useState, useEffect } from 'react';
import SubmissionDetailsModal from './SubmissionDetailsModal';

const Submissions = () => {
    const [submissions, setSubmissions] = useState([]);
    const [totalCount, setTotalCount] = useState(0);
    const [departments, setDepartments] = useState([]);
    const [includeTemp, setIncludeTemp] = useState(false);
    
    // Search input & debounced search term
    const [searchInput, setSearchInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    
    const [filterDept, setFilterDept] = useState('');
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    
    const itemsPerPage = 50;

    // Debounce search input changes
    useEffect(() => {
        const handler = setTimeout(() => {
            setSearchTerm(searchInput);
            setCurrentPage(1); // Reset page on filter/search change
        }, 500);

        return () => clearTimeout(handler);
    }, [searchInput]);

    // Re-fetch submissions when filters/page/includeTemp change
    useEffect(() => {
        fetchSubmissions();
        fetchDepartmentsList();
    }, [currentPage, searchTerm, filterDept, includeTemp]);

    const fetchDepartmentsList = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/submissions/departments?includeTemp=${includeTemp}`, {
                credentials: 'include'
            });
            const data = await response.json();
            if (Array.isArray(data)) {
                setDepartments(data);
            }
        } catch (err) {
            console.error('Error fetching departments list:', err);
        }
    };

    const fetchSubmissions = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams({
                page: String(currentPage),
                limit: String(itemsPerPage),
                search: searchTerm,
                dept: filterDept,
                includeTemp: String(includeTemp)
            });
            const response = await fetch(`${import.meta.env.VITE_API_URL}/submissions?${queryParams.toString()}`, {
                credentials: 'include'
            });
            const data = await response.json();
            setSubmissions(data.submissions || []);
            setTotalCount(data.total || 0);
            setTotalPages(data.totalPages || 1);
        } catch (err) {
            console.error('Error fetching submissions:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAllSubmissions = async () => {
        if (!window.confirm("Are you sure you want to delete ALL student submissions? This will wipe all registration records, reset payment statuses, and delete all locally saved student photos and signatures. This is IRREVERSIBLE!")) {
            return;
        }
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/all-submissions`, {
                method: 'DELETE',
                credentials: 'include'
            });
            const data = await response.json();
            if (response.ok && data.success) {
                alert(`Successfully cleared submissions. Wiped ${data.deletedPermanent} permanent and ${data.deletedTemporary} temporary submissions.`);
                fetchSubmissions();
                fetchDepartmentsList();
            } else {
                alert(data.message || 'Failed to delete submissions');
            }
        } catch (err) {
            console.error('Delete error:', err);
            alert('Error clearing submissions');
        }
    };

    const handleExportExcel = () => {
        const queryParams = new URLSearchParams({
            search: searchTerm,
            dept: filterDept,
            includeTemp: String(includeTemp)
        });
        
        window.open(`${import.meta.env.VITE_API_URL}/admin/export-submissions?${queryParams.toString()}`, '_blank');
    };

    // Calculate total count of all departments combined from fetch
    const totalAllDepartments = departments.reduce((acc, d) => acc + (d.count || 0), 0);

    return (
        <div className="p-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h2 className="text-xl sm:text-2xl font-bold flex flex-wrap items-center gap-2 sm:gap-3">
                    Student Submissions
                    <span className="bg-blue-100 text-blue-800 text-xs font-black px-3 py-1 rounded-full shadow-sm">
                        Total Match: {totalCount}
                    </span>
                </h2>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto justify-end">
                    <button 
                        onClick={handleExportExcel}
                        className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg transition-colors shadow-sm text-sm text-center flex items-center justify-center gap-2"
                    >
                        📥 Export Excel (XLSX)
                    </button>
                    <button 
                        onClick={handleDeleteAllSubmissions}
                        className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-lg transition-colors shadow-sm text-sm text-center"
                    >
                        Wipe All Submissions
                    </button>
                </div>
            </div>
            
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 items-center">
                <input
                    type="text"
                    placeholder="Search by name, roll, or reg..."
                    className="px-4 py-2 border rounded w-full md:w-auto flex-grow text-sm focus:outline-none focus:border-blue-500"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                />
                <select 
                    className="px-4 py-2 border rounded w-full md:w-auto max-w-full text-ellipsis overflow-hidden text-sm focus:outline-none focus:border-blue-500 bg-white"
                    value={filterDept}
                    onChange={(e) => {
                        setFilterDept(e.target.value);
                        setCurrentPage(1); // Reset page on department change
                    }}
                >
                    <option value="">All Departments ({totalAllDepartments})</option>
                    {departments.map(dept => (
                        <option key={dept._id} value={dept._id}>{dept._id} ({dept.count})</option>
                    ))}
                </select>
                <button
                    onClick={() => {
                        setIncludeTemp(prev => !prev);
                        setCurrentPage(1);
                    }}
                    className={`px-4 py-2 rounded border font-bold text-sm transition-all duration-200 flex items-center gap-2 select-none w-full md:w-auto justify-center shadow-sm ${
                        includeTemp 
                            ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700' 
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                >
                    <span className={`w-2 h-2 rounded-full ${includeTemp ? 'bg-white animate-pulse' : 'bg-gray-400'}`}></span>
                    With Temporary Submissions
                </button>
            </div>

            {/* Submissions Table with Spinner */}
            <div className="overflow-x-auto bg-white rounded shadow relative min-h-[300px]">
                {loading && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center z-10 transition-opacity">
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-xs font-black text-blue-600 uppercase tracking-widest animate-pulse">Loading Submissions...</p>
                        </div>
                    </div>
                )}

                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-100 border-b">
                            <th className="px-4 py-3 font-semibold text-sm">Date</th>
                            <th className="px-4 py-3 font-semibold text-sm">Name</th>
                            <th className="px-4 py-3 font-semibold text-sm">Roll / Reg</th>
                            <th className="px-4 py-3 font-semibold text-sm">Dept / Sem</th>
                            <th className="px-4 py-3 font-semibold text-sm">Status</th>
                            <th className="px-4 py-3 font-semibold text-sm">Amount</th>
                            <th className="px-4 py-3 font-semibold text-sm text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {submissions.map((sub) => (
                            <tr key={sub._id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm">
                                    {(() => {
                                        const dateVal = sub.submittedAt || sub.createdAt || sub.finalizedAt;
                                        if (!dateVal) return 'N/A';
                                        const dateObj = dateVal?.$date ? new Date(dateVal.$date) : new Date(dateVal);
                                        return isNaN(dateObj.getTime()) ? 'N/A' : dateObj.toLocaleDateString();
                                    })()}
                                </td>
                                <td className="px-4 py-3 text-sm font-medium">
                                    <div className="flex items-center gap-2">
                                        {sub.name}
                                        {sub.isTemp && (
                                            <span className="bg-orange-100 text-orange-800 text-[10px] font-black px-1.5 py-0.5 rounded tracking-widest uppercase">
                                                Temp
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <div>Ad.Roll: {sub.admission_roll}</div>
                                    <div className="text-xs text-gray-500">HSC Reg: {sub?.hsc_regi}</div>
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <div>{sub.dept_name}</div>
                                </td>
                                <td className="px-4 py-3 text-sm">
                                    <div className="flex flex-col gap-1">
                                        {(() => {
                                            const regStatus = typeof sub.paymentStatus === 'object' 
                                                ? sub.paymentStatus?.registration?.status 
                                                : sub.paymentStatus;
                                            
                                            return (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter w-8">Adm:</span>
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                        regStatus === 'Paid' ? 'bg-green-100 text-green-700' : 
                                                        regStatus === 'Offline' ? 'bg-blue-100 text-blue-700' : 
                                                        regStatus === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 
                                                        'bg-red-100 text-red-700'
                                                    }`}>
                                                        {regStatus || 'Unpaid'}
                                                    </span>
                                                </div>
                                            );
                                        })()}
                                        {typeof sub.paymentStatus === 'object' && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter w-8">Asso:</span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                                    sub.paymentStatus?.association?.status === 'Paid' ? 'bg-green-100 text-green-700' : 
                                                    sub.paymentStatus?.association?.status === 'Offline' ? 'bg-blue-100 text-blue-700' : 
                                                    'bg-gray-100 text-gray-500'
                                                }`}>
                                                    {sub.paymentStatus?.association?.status || 'Unpaid'}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-sm font-bold">
                                    ৳{typeof sub.paymentStatus === 'object' 
                                        ? (sub.paymentStatus?.registration?.amount || sub.feeAmount || '0') 
                                        : (sub.feeAmount || '17000')}
                                </td>
                                <td className="px-4 py-3 text-sm text-center">
                                    <button 
                                        onClick={() => setSelectedSubmission(sub)}
                                        className="bg-blue-600 text-white px-3 py-1 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-sm"
                                    >
                                        View Details
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {submissions.length === 0 && !loading && (
                    <div className="p-8 text-center text-gray-500">No submissions found.</div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6 px-4">
                    <p className="text-xs font-bold text-gray-500">
                        Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} entries
                    </p>
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1 || loading}
                            className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-bold disabled:opacity-40 hover:bg-gray-50 transition-colors"
                        >
                            Previous
                        </button>
                        <span className="px-3 py-1.5 text-xs font-black text-blue-600 bg-blue-50 rounded-lg">
                            {currentPage} of {totalPages}
                        </span>
                        <button 
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages || loading}
                            className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-bold disabled:opacity-40 hover:bg-gray-50 transition-colors"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {selectedSubmission && (
                <SubmissionDetailsModal 
                    submission={selectedSubmission} 
                    onClose={() => {
                        setSelectedSubmission(null);
                        fetchSubmissions(); // Re-fetch to update any status modified inside the details modal
                    }} 
                />
            )}
        </div>
    );
};

export default Submissions;
