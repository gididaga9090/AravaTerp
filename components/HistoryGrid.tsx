import React from 'react';
import { DataGrid } from './DataGrid';
import { SafeRender } from './SafeRender';
import { RenderLog } from '../types/index';

interface HistoryGridProps {
  logs: RenderLog[];
  className?: string;
}

export const HistoryGrid: React.FC<HistoryGridProps> = ({ logs, className }) => {
  return (
    <div className={className}>
      <h3 className="text-lg font-bold text-gray-300 mb-4">Render History</h3>
      <DataGrid<RenderLog>
        data={logs}
        keyExtractor={(log) => log.id}
        emptyMessage="No render history available."
        columns={[
          { 
            key: 'created_at', 
            header: 'Time', 
            width: '20%',
            render: (log) => (
              <span className="text-gray-400 text-xs">
                {new Date(log.created_at).toLocaleString()}
              </span>
            )
          },
          { 
            key: 'status', 
            header: 'Status', 
            width: '15%',
            render: (log) => (
              <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                log.status === 'completed' ? 'bg-green-900 text-green-300' :
                log.status === 'failed' ? 'bg-red-900 text-red-300' :
                'bg-blue-900 text-blue-300'
              }`}>
                {log.status}
              </span>
            )
          },
          { 
            key: 'payload', 
            header: 'Details', 
            render: (log) => {
              // Validating payload existence before rendering
              if (!log.payload || Object.keys(log.payload).length === 0) {
                return <span className="text-gray-600 italic">No details</span>;
              }
              return (
                <div className="max-w-xs truncate text-xs font-mono text-gray-500">
                  <SafeRender data={log.payload} />
                </div>
              );
            }
          }
        ]}
      />
    </div>
  );
};
