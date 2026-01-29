import React from 'react';

interface SafeRenderProps {
  data: unknown;
  fallback?: React.ReactNode;
  className?: string;
  /**
   * If true, renders objects as a JSON string code block.
   * If false, attempts to render a 'label', 'name', or 'id' property.
   */
  asJson?: boolean;
}

/**
 * ATOMIC UI: SafeRender
 * The primary guard against React Error #31 (Objects are not valid as a React child).
 * 
 * Usage: 
 * <SafeRender data={user} /> -> renders user.name or user.email
 * <SafeRender data={date} /> -> renders locale string
 */
export const SafeRender: React.FC<SafeRenderProps> = ({ 
  data, 
  fallback = <span className="opacity-50">-</span>, 
  className,
  asJson = false
}) => {
  // 1. Null/Undefined check
  if (data === null || data === undefined) {
    return <span className={className}>{fallback}</span>;
  }

  let content: React.ReactNode;

  // 2. Primitives
  if (typeof data === 'string' || typeof data === 'number' || typeof data === 'boolean') {
    content = String(data);
  }
  // 3. Dates
  else if (data instanceof Date) {
    content = data.toLocaleString();
  }
  // 4. React Elements (already safe)
  else if (React.isValidElement(data)) {
    return data;
  }
  // 5. Objects / Arrays (Danger Zone)
  else if (typeof data === 'object') {
    if (asJson) {
      content = (
        <code className="font-mono text-[10px] bg-black/50 px-1 py-0.5 rounded break-all">
          {JSON.stringify(data).slice(0, 100)}
          {JSON.stringify(data).length > 100 ? '...' : ''}
        </code>
      );
    } else {
      // Smart Fallback: Try to find a human-readable field
      const safeData = data as Record<string, unknown>;
      const displayCandidate = 
        safeData.label || 
        safeData.name || 
        safeData.title || 
        safeData.id || 
        safeData.email;

      // Ensure the extracted value is renderable (string or number) before assigning to content
      if (typeof displayCandidate === 'string' || typeof displayCandidate === 'number') {
        content = displayCandidate;
      } else {
        content = JSON.stringify(data);
      }
    }
  } 
  // 6. Functions/Symbols/Other
  else {
    content = String(data);
  }

  return <span className={className}>{content}</span>;
};