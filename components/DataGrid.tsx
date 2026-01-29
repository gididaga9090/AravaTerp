import React from 'react';
import { SafeRender } from './SafeRender';

interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  width?: string;
}

interface DataGridProps<T> {
  data: T[] | undefined | null;
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  emptyMessage?: string;
  className?: string;
}

/**
 * Validates and safely renders lists of objects.
 * Prevents runtime crashes by filtering null/undefined items before mapping.
 * Uses function declaration to avoid TSX arrow function generic ambiguity.
 */
export function DataGrid<T extends object>({
  data,
  columns,
  keyExtractor,
  emptyMessage = 'No items found',
  className = ''
}: DataGridProps<T>) {
  // Safe validation of input array
  if (!data || !Array.isArray(data)) {
    return <div className="p-4 text-gray-500 italic text-sm">{emptyMessage}</div>;
  }

  // Filter out invalid entries in the array to prevent render crashes
  const validData = data.filter(item => item !== null && item !== undefined);

  if (validData.length === 0) {
    return <div className="p-4 text-gray-500 italic text-sm">{emptyMessage}</div>;
  }

  return (
    <div className={`w-full overflow-hidden border border-gray-800 rounded-lg bg-gray-900/50 ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-900 text-gray-400 uppercase font-medium text-xs">
            <tr>
              {columns.map((col) => (
                <th 
                  key={col.key} 
                  className="px-4 py-3 border-b border-gray-800"
                  style={{ width: col.width }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {validData.map((item, index) => {
              const rowKey = keyExtractor(item) || `row-${index}`;
              return (
                <tr key={rowKey} className="hover:bg-gray-800/50 transition-colors">
                  {columns.map((col) => (
                    <td key={`${rowKey}-${col.key}`} className="px-4 py-3 text-gray-300">
                      <SafeRender 
                        data={col.render ? col.render(item) : (item as any)[col.key]} 
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
