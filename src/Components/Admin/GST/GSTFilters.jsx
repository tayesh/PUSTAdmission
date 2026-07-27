import React from 'react';

const SESSIONS = ['2025-26'];
const UNITS = ['A', 'B', 'C'];

const GSTFilters = ({ selectedSession, setSelectedSession, selectedUnit, setSelectedUnit }) => {
    return (
        <div className="flex flex-wrap gap-4 items-center bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
            <div className="flex items-center gap-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Academic Session</label>
                <div className="flex bg-white border rounded-lg overflow-hidden shadow-sm">
                    {SESSIONS.map(s => (
                        <button
                            key={s}
                            onClick={() => setSelectedSession(s)}
                            className={`px-4 py-2 text-xs font-bold transition-all ${selectedSession === s ? 'bg-blue-600 text-white shadow-inner' : 'text-gray-500 hover:bg-gray-50'}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex items-center gap-3 ml-auto">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Unit</label>
                <div className="flex bg-white border rounded-lg overflow-hidden shadow-sm">
                    {UNITS.map(u => (
                        <button
                            key={u}
                            onClick={() => setSelectedUnit(u)}
                            className={`px-6 py-2 text-xs font-bold transition-all ${selectedUnit === u ? 'bg-indigo-600 text-white shadow-inner' : 'text-gray-500 hover:bg-gray-50'}`}
                        >
                            {u}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default GSTFilters;
