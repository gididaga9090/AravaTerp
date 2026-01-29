import React, { useEffect, useState } from 'react';
import { logger } from '../lib/logger';
import { LogEntry } from '../types/index';
import { SafeRender } from './SafeRender';
import { Button } from './Button';

interface ErrorFeedbackProps {
  onRetry?: () => void;
}

export const ErrorFeedback: React.FC<ErrorFeedbackProps> = ({ onRetry }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Load initial history
    setLogs(logger.getHistory());

    // Subscribe to new events
    const unsubscribe = logger.subscribe((newEntry) => {
      setLogs((prev) => [newEntry, ...prev].slice(0, 100)); // Keep last 100
      if (newEntry.level === 'error') {
        setIsOpen(true); // Auto-open on error
      }
    });

    return unsubscribe;
  }, []);

  const handleDownload = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `marketgen_logs_${Date.now()}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
    } catch (e) {
      console.error("Failed to download logs", e);
    }
  };
  
  const handleCopy = () => {
    try {
        const text = logs.map(l => `[${l.timestamp}] ${l.level.toUpperCase()}: ${l.message} ${l.data ? JSON.stringify(l.data) : ''}`).join('\n');
        navigator.clipboard.writeText(text);
        alert('Logs copied to clipboard!');
    } catch (e) {
        alert('Failed to copy logs');
    }
  };

  const clearLogs = () => {
    // Note: This only clears local state view, not the persistent logger history
    setLogs([]); 
    setIsOpen(false);
  };

  const latestError = logs.find(l => l.level === 'error');
  const hasErrors = !!latestError;

  return (
    <>
      {/* Floating Trigger Button (Always Visible when closed) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className={`
             fixed bottom-4 right-4 z-50 p-3 rounded-full shadow-2xl transition-all transform hover:scale-110
             ${hasErrors ? 'bg-red-600 animate-pulse text-white' : 'bg-gray-800 border border-gray-700 text-gray-400 hover:text-white'}
          `}
          title="Open System Logs"
        >
           {hasErrors ? (
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
           ) : (
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
           )}
        </button>
      )}

      {/* Log Panel */}
      <div className={`fixed bottom-4 right-4 z-50 w-full max-w-md transition-all duration-300 transform ${isOpen ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-[120%] opacity-0 pointer-events-none'}`}>
        <div className="bg-gray-900 border border-gray-700 shadow-2xl rounded-lg overflow-hidden flex flex-col max-h-[500px]">
          {/* Header */}
          <div 
            className={`px-4 py-3 flex items-center justify-between w-full border-b border-white/10 ${hasErrors ? 'bg-red-900/30' : 'bg-gray-800'}`}
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{hasErrors ? '⚠️' : 'ℹ️'}</span>
              <div>
                <h4 className="text-sm font-bold text-gray-200">{hasErrors ? 'System Alert' : 'System Logs'}</h4>
                <p className="text-[10px] text-gray-400">Recorded {logs.length} events</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white p-1">
               ✕
            </button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto bg-black/95 p-2 font-mono text-xs space-y-2 flex-grow min-h-[200px]">
            {logs.length === 0 ? (
                <div className="text-center text-gray-600 py-10">No logs recorded yet.</div>
            ) : logs.map((log) => (
              <div 
                key={log.id} 
                className={`p-2 rounded border-s-2 ${
                  log.level === 'error' ? 'border-red-500 bg-red-900/10 text-red-200' :
                  log.level === 'warn' ? 'border-yellow-500 bg-yellow-900/10 text-yellow-200' :
                  'border-brand-500 bg-gray-800/30 text-gray-400'
                }`}
              >
                <div className="flex justify-between opacity-50 mb-1">
                  <span className="opacity-70">{log.timestamp.split('T')[1].split('.')[0]}</span>
                  <span className="uppercase tracking-wider font-bold text-[10px]">{log.level}</span>
                </div>
                <div className="break-words font-medium">
                  <SafeRender data={log.message} />
                </div>
                {log.data && (
                  <div className="mt-1.5 opacity-80">
                    <SafeRender data={log.data} asJson />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Footer Actions */}
          <div className="p-2 bg-gray-800 border-t border-gray-700 flex gap-2">
             <Button 
               variant="outline" 
               size="sm" 
               onClick={handleCopy} 
               className="flex-1 border-gray-600 text-gray-300"
               leftIcon={
                   <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
               }
             >
               Copy
             </Button>
             <Button 
               variant="ghost" 
               size="sm" 
               onClick={handleDownload} 
               className="px-2 text-gray-400"
               title="Download JSON"
             >
               ⬇
             </Button>
             
             {hasErrors && onRetry && (
               <Button 
                 variant="primary" 
                 size="sm" 
                 onClick={onRetry} 
                 className="flex-1"
               >
                 Retry
               </Button>
             )}
             {!hasErrors && (
               <Button variant="ghost" size="sm" onClick={clearLogs} className="flex-1">
                 Clear
               </Button>
             )}
          </div>
        </div>
      </div>
    </>
  );
};