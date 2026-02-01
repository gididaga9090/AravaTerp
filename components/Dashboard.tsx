import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RenderLog, ProjectState } from '../types/index';
import { PersistenceService } from '../services/persistenceService';
import { DataGrid } from './DataGrid';
import { SafeRender } from './SafeRender';
import { Button } from './Button';
import { logSystemEvent } from '../lib/logger';
import { slideUp, staggerContainer } from '../lib/animations';

interface DashboardProps {
  onLoadProject: (state: ProjectState) => void;
  t: any;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionDiv = motion.div as any;

export const Dashboard: React.FC<DashboardProps> = ({ onLoadProject, t }) => {
  const [logs, setLogs] = useState<RenderLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load Data on Mount
  useEffect(() => {
    let isMounted = true;
    const fetchLogs = async () => {
      try {
        const data = await PersistenceService.getRenderLogs();
        if (isMounted) {
            setLogs(data);
            setIsLoading(false);
        }
      } catch (err) {
        logSystemEvent('Dashboard: Fetch failed', err, 'error');
        if (isMounted) setIsLoading(false);
      }
    };
    fetchLogs();
    
    // Simple polling for dashboard updates
    const interval = setInterval(fetchLogs, 5000);
    return () => {
        isMounted = false;
        clearInterval(interval);
    };
  }, []);

  const handleDownloadJson = (log: RenderLog) => {
    try {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(log, null, 2));
        const a = document.createElement('a');
        a.href = dataStr;
        a.download = `log_${log.id}.json`;
        a.click();
    } catch (e) {
        logSystemEvent('JSON Export failed', e, 'error');
    }
  };

  const handleDuplicate = (log: RenderLog) => {
      if (!log.payload.snapshot) {
          alert('Snapshot not available for this project.');
          return;
      }
      
      const newProjectState = {
          ...log.payload.snapshot,
          meta: {
              ...log.payload.snapshot.meta,
              name: `${log.payload.snapshot.meta.name} (Copy)`
          }
      };
      
      onLoadProject(newProjectState);
  };

  return (
    <MotionDiv variants={staggerContainer} initial="hidden" animate="visible" className="space-y-8">
      <MotionDiv variants={slideUp} className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-display font-bold text-white">{t.projectHistory}</h2>
          <p className="text-sm text-gray-400 mt-1">Monitor render jobs and manage past projects.</p>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
             Refresh Data
           </Button>
        </div>
      </MotionDiv>

      <MotionDiv variants={slideUp}>
        {isLoading ? (
            <div className="flex items-center justify-center h-64 bg-gray-900/30 rounded-xl border border-gray-800">
                <div className="flex flex-col items-center gap-4">
                     <svg className="animate-spin h-8 w-8 text-brand-500" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                     <p className="text-sm text-gray-500">Loading History...</p>
                </div>
            </div>
        ) : (
            <DataGrid<RenderLog>
                data={logs}
                keyExtractor={(item) => item.id}
                emptyMessage="No project history found."
                className="min-h-[400px]"
                columns={[
                    {
                        key: 'name',
                        header: t.projName,
                        width: '25%',
                        render: (log) => (
                            <div className="flex flex-col">
                                <span className="font-medium text-white text-sm">
                                    <SafeRender data={log.payload?.snapshot?.meta?.name || log.project_id} />
                                </span>
                                <span className="text-[10px] text-gray-500 font-mono">{log.id.substring(0,8)}</span>
                                <span className="text-[10px] text-gray-600">
                                   {t.assetsCount}: {log.payload?.snapshot?.assets?.length || 0}
                                </span>
                            </div>
                        )
                    },
                    {
                        key: 'status',
                        header: 'Status',
                        width: '15%',
                        render: (log) => {
                            const statusColors = {
                                completed: 'bg-green-500/10 text-green-400 border-green-500/20',
                                processing: 'bg-gold-500/10 text-gold-400 border-gold-500/20 animate-pulse',
                                failed: 'bg-red-500/10 text-red-400 border-red-500/20',
                                idle: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
                                polling: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                            };
                            return (
                                <div className="flex flex-col gap-1">
                                    <span className={`w-fit px-2.5 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${statusColors[log.status] || statusColors.idle}`}>
                                        {log.status}
                                    </span>
                                    {log.payload.downloaded_at ? (
                                        <span className="text-[9px] text-green-500 flex items-center gap-1">
                                           ✅ {t.downloadedAt}
                                        </span>
                                    ) : (
                                        <span className="text-[9px] text-gray-600">{t.notDownloaded}</span>
                                    )}
                                </div>
                            );
                        }
                    },
                    {
                        key: 'created_at',
                        header: 'Time',
                        width: '20%',
                        render: (log) => (
                            <span className="text-gray-400 text-xs flex flex-col">
                                <span>{new Date(log.created_at).toLocaleDateString()}</span>
                                <span className="opacity-50">{new Date(log.created_at).toLocaleTimeString()}</span>
                            </span>
                        )
                    },
                    {
                        key: 'actions',
                        header: '',
                        width: '40%',
                        render: (log) => (
                            <div className="flex items-center justify-end gap-2 flex-wrap">
                                {/* Duplicate Button */}
                                {log.payload.snapshot && (
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="text-brand-400 border border-brand-900/50 hover:bg-brand-900/20"
                                        onClick={() => handleDuplicate(log)}
                                        leftIcon={
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 01-2-2v10a2 2 0 012 2h8a2 2 0 012-2v-2" /></svg>
                                        }
                                    >
                                        {t.duplicate}
                                    </Button>
                                )}

                                {/* Download Video Action */}
                                {log.status === 'completed' && log.payload?.output_url && (
                                    <a 
                                        href={log.payload.output_url} 
                                        download 
                                        className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded hover:bg-green-500 transition-colors h-8"
                                    >
                                        MP4
                                    </a>
                                )}

                                {/* Export JSON Action */}
                                <button 
                                    onClick={() => handleDownloadJson(log)}
                                    className="p-1.5 text-gray-500 hover:text-white transition-colors"
                                    title="Export JSON Log"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                </button>
                            </div>
                        )
                    }
                ]}
            />
        )}
      </MotionDiv>
    </MotionDiv>
  );
};