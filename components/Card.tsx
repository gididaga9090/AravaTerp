import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  bordered?: boolean;
}

/**
 * ATOMIC UI: Card
 * A primitive container with consistent background and border logic.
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
        bg-gray-900/50 backdrop-blur-sm rounded-xl overflow-hidden
        ${bordered ? 'border border-gray-800' : ''}
        ${hover ? 'transition-transform hover:-translate-y-1 hover:shadow-xl hover:border-gray-600 cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};
