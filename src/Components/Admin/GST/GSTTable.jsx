import React from 'react';

const GSTTable = ({ results, totalPages, page, setPage, viewStudentDetails, rangeText, totalCount }) => {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/80 border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4 font-black text-[10px] text-gray-400 uppercase tracking-widest">Roll Number</th>
                            <th className="px-6 py-4 font-black text-[10px] text-gray-400 uppercase tracking-widest">Student Name</th>
                            <th className="px-6 py-4 font-black text-[10px] text-gray-400 uppercase tracking-widest text-center">GST Marks</th>
                            <th className="px-6 py-4 font-black text-[10px] text-gray-400 uppercase tracking-widest text-center">Merit Position</th>
                            <th className="px-6 py-4 font-black text-[10px] text-gray-400 uppercase tracking-widest text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {results.map((res) => (
                            <tr key={res._id} className="hover:bg-blue-50/30 transition-colors group">
                                <td className="px-6 py-4">
                                    <span className="font-mono font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg text-xs">
                                        {res.admission_roll}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="font-bold text-gray-700 uppercase text-xs">{res.name}</p>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase">{res.gender || 'Unknown'}</p>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="font-black text-gray-800 text-sm">{res.TOTAL}</span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] font-black text-gray-500">
                                        #{res['Merit Position']}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <button 
                                        onClick={() => viewStudentDetails(res.admission_roll)}
                                        className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all transform hover:scale-110 active:scale-95 group-hover:shadow-md"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.644C3.399 8.049 7.21 5 12 5c4.79 0 8.601 3.049 9.964 6.678a1.012 1.012 0 010 .644C20.601 15.951 16.79 19 12 19c-4.79 0-8.601-3.049-9.964-6.678z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {results.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-20 text-center">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-2">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H4a2 2 0 00-2 2v7m18 0v5a2 2 0 01-2 2H4a2 2 0 01-2-2v-5m18 0h-2M4 13h2m14 0h2M4 13H2" />
                                            </svg>
                                        </div>
                                        <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No student records found</p>
                                        <p className="text-xs text-gray-400 font-bold">Try adjusting your filters or upload a new data file</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            
            <div className="p-6 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center">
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
                        disabled={page === 1} 
                        onClick={() => setPage(p => p - 1)} 
                        className="px-4 py-1.5 bg-white border-2 border-gray-100 rounded-lg text-[10px] font-black uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 disabled:opacity-30 disabled:hover:border-gray-100 disabled:hover:text-gray-400 transition-all shadow-sm"
                    >
                        Previous
                    </button>
                    <button 
                        disabled={page === totalPages || totalPages === 0} 
                        onClick={() => setPage(p => p + 1)} 
                        className="px-4 py-1.5 bg-white border-2 border-gray-100 rounded-lg text-[10px] font-black uppercase tracking-widest hover:border-blue-500 hover:text-blue-600 disabled:opacity-30 disabled:hover:border-gray-100 disabled:hover:text-gray-400 transition-all shadow-sm"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GSTTable;
