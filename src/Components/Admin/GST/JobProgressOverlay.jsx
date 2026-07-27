import React from 'react';

const JobProgressOverlay = ({ loading, progressType, progress, processedCount, estimatedTime }) => {
    if (!loading || !progressType) return null;

    return (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-40 flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
            <div className="max-w-md w-full">
                <div className="relative w-full h-4 bg-gray-100 rounded-full mb-10 overflow-hidden border-2 border-gray-50 shadow-inner">
                    <div 
                        className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-700 ease-out shadow-lg" 
                        style={{ width: `${progress}%` }}
                    >
                        <div className="w-full h-full opacity-30 bg-[length:20px_20px] bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] animate-[progress-bar-stripes_1s_linear_infinite]"></div>
                    </div>
                </div>

                <h4 className="text-3xl font-black text-gray-800 uppercase tracking-tighter mb-2">
                    {progressType === 'upload' ? 'Syncing Database' : 'Generating Export'}
                </h4>
                
                <div className="flex flex-col items-center gap-2 mb-10">
                    <div className="flex items-baseline gap-3">
                        <span className="text-blue-600 font-black text-7xl tracking-tighter italic">{progress}%</span>
                    </div>
                    <p className="text-gray-400 font-black uppercase tracking-[0.2em] text-xs">
                        Processed {processedCount.toLocaleString()} Student Records
                    </p>
                </div>

                {estimatedTime > 0 && (
                    <div className="inline-flex items-center gap-3 bg-blue-50 px-8 py-4 rounded-[2rem] border border-blue-100 shadow-sm animate-bounce">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-blue-900 font-black text-sm uppercase tracking-widest">
                            Est. Time: <span className="text-blue-600">{Math.floor(estimatedTime / 60)}m {Math.round(estimatedTime % 60)}s</span>
                        </p>
                    </div>
                )}
            </div>
            
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes progress-bar-stripes {
                    from { background-position: 20px 0; }
                    to { background-position: 0 0; }
                }
            `}} />
        </div>
    );
};

export default JobProgressOverlay;
