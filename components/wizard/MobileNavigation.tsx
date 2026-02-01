import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../Button';
import { SafeRender } from '../SafeRender';

interface MobileNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onPrev: (e: React.MouseEvent<HTMLButtonElement>) => void;
  isProcessing?: boolean;
  t: any;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionDiv = motion.div as any;

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  currentStep,
  totalSteps,
  onNext,
  onPrev,
  isProcessing = false,
  t
}) => {
  const isLastStep = currentStep === totalSteps;
  const progress = (currentStep / totalSteps) * 100;

  return (
    <MotionDiv 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 start-0 end-0 bg-obsidian-900/95 backdrop-blur-xl border-t border-white/10 p-4 md:hidden z-50 pb-safe"
    >
      {/* Progress Bar */}
      <div className="absolute top-0 start-0 h-0.5 bg-gray-800 w-full">
        <MotionDiv 
          className="h-full bg-brand-500"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="md"
          onClick={onPrev}
          disabled={currentStep === 1 || isProcessing}
          className="flex-1"
        >
          {t.back}
        </Button>
        
        <div className="text-xs text-gray-500 font-mono text-center px-2">
          <SafeRender data={currentStep} /> / <SafeRender data={totalSteps} />
        </div>

        <Button
          variant={isLastStep ? 'primary' : 'outline'}
          size="md"
          onClick={onNext}
          isLoading={isProcessing}
          disabled={isProcessing}
          className={`flex-1 ${!isLastStep ? 'bg-white/5 border-white/10 text-white' : ''}`}
        >
          {isLastStep ? t.render : t.next}
        </Button>
      </div>
    </MotionDiv>
  );
};