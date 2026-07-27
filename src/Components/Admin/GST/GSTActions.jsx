import React from 'react';

const GSTActions = ({ handleFileUpload, handleArchUpload, handleExport, handleDeleteAll, handleGenerateAssignment, search, setSearch, loading }) => {
    return (
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <div className="flex-1 min-w-[300px]">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search by Admission Roll..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-100 rounded-xl focus:border-blue-500 focus:bg-white outline-none transition-all shadow-sm font-bold text-gray-700 bg-gray-50/50"
                    />
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            <div className="flex gap-2">
                <button
                    onClick={handleDeleteAll}
                    disabled={loading}
                    className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all border border-red-100 disabled:opacity-50"
                >
                    Clear Data
                </button>

                <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="excel-upload"
                    accept=".xlsx, .xls"
                    disabled={loading}
                />
                <label
                    htmlFor="excel-upload"
                    className={`cursor-pointer bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-green-100 flex items-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                    </svg>
                    Upload GST
                </label>

                <input
                    type="file"
                    onChange={handleArchUpload}
                    className="hidden"
                    id="arch-upload"
                    accept=".xlsx, .xls"
                    disabled={loading}
                />
                <label
                    htmlFor="arch-upload"
                    className={`cursor-pointer bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-purple-100 flex items-center gap-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                    Upload Arch
                </label>

                <button
                    onClick={handleExport}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-blue-100 flex items-center gap-2 disabled:opacity-50"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h12a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Export Eligibility
                </button>
            </div>
        </div>
    );
};

export default GSTActions;
