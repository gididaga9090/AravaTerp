import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  bordered?: boolean;
}

/**
 * ATOMIC UI: Card
 * Adaptive background for Light/Dark modes.
 */
export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  hover = false,
  bordered = true,
  ...props 
}) => {
  return (
    <div 
      className={`
        bg-white dark:bg-gray-900/50 backdrop-blur-sm rounded-xl overflow-hidden
        ${bordered ? 'border border-gray-200 dark:border-gray-800' : ''}
        ${hover ? 'transition-all hover:-translate-y-1 hover:shadow-xl hover:border-gray-300 dark:hover:border-gray-600 cursor-pointer' : 'shadow-sm dark:shadow-none'}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};