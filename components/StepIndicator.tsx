import React from 'react';
import { motion } from 'framer-motion';
import { STEPS } from '../constants';

interface StepIndicatorProps {
  currentStep: number;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors in this environment
const MotionDiv = motion.div as any;
const MotionSvg = motion.svg as any;

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  return (
    <nav aria-label="Project Progress" className="w-full mb-8">
      <ol role="list" className="flex items-center w-full">
        {STEPS.map((step, stepIdx) => {
          const isCurrent = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          const isLast = stepIdx === STEPS.length - 1;

          return (
            <li key={step.label} className={`${!isLast ? 'flex-1' : ''} relative flex flex-col items-center`}>
              {/* Connector Line */}
              {!isLast && (
                <div className="absolute top-4 start-[50%] w-full h-0.5 bg-gray-800 -z-10" aria-hidden="true">
                   <MotionDiv 
                     className="h-full bg-brand-500 origin-left"
                     initial={{ scaleX: 0 }}
                     animate={{ scaleX: isCompleted ? 1 : 0 }}
                     transition={{ duration: 0.5, ease: "easeInOut" }}
                   />
                </div>
              )}

              {/* Step Circle */}
              <div className="group relative flex flex-col items-center gap-2">
                <MotionDiv
                    initial={false}
                    animate={{
                        backgroundColor: isCompleted ? '#0284c7' : isCurrent ? '#0f172a' : '#0f172a',
                        borderColor: isCompleted ? '#0284c7' : isCurrent ? '#0ea5e9' : '#4b5563',
                        scale: isCurrent ? 1.1 : 1
                    }}
                    transition={{ duration: 0.3 }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 z-10"
                >
                    {isCompleted ? (
                      <MotionSvg 
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="h-5 w-5 text-white" 
                        viewBox="0 0 20 20" 
                        fill="currentColor"
                      >
                        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                      </MotionSvg>
                    ) : (
                      <MotionDiv 
                        animate={{ opacity: isCurrent ? 1 : 0 }}
                        className="h-2.5 w-2.5 rounded-full bg-brand-500" 
                      />
                    )}
                </MotionDiv>
                
                {/* Label */}
                <span className={`
                    hidden sm:block text-xs font-medium transition-colors duration-300
                    ${isCurrent ? 'text-white' : 'text-gray-500'}
                `}>
                  {step.label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      
      {/* Mobile Label Fallback */}
      <div className="sm:hidden text-center mt-4">
         <span className="text-sm font-medium text-brand-400">
            Step {currentStep}: {STEPS.find(s => s.id === currentStep)?.label}
         </span>
      </div>
    </nav>
  );
};