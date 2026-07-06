import React from 'react';
import { motion } from 'motion/react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface ProgressStep {
  label: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
}

interface ProgressIndicatorProps {
  percentage: number;
  steps: ProgressStep[];
  title: string;
}

export default function ProgressIndicator({ percentage, steps, title }: ProgressIndicatorProps) {
  return (
    <div id="progress-container" className="p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl max-w-md w-full mx-auto">
      <div className="mb-4">
        <h4 className="text-sm font-semibold text-slate-200 tracking-wide uppercase">{title}</h4>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-slate-400 font-medium">Progress</span>
          <span className="text-lg font-bold text-teal-400 font-mono">{Math.round(percentage)}%</span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-2 border border-slate-750">
          <motion.div 
            className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ ease: "easeOut", duration: 0.3 }}
          />
        </div>
      </div>

      {/* Steps List */}
      <div className="space-y-3 mt-5 border-t border-slate-800 pt-4">
        {steps.map((step, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs py-1">
            <div className="flex items-center gap-3">
              {step.status === 'running' && (
                <Loader2 className="h-4 w-4 text-teal-400 animate-spin" />
              )}
              {step.status === 'completed' && (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              )}
              {step.status === 'failed' && (
                <AlertCircle className="h-4 w-4 text-rose-500" />
              )}
              {step.status === 'idle' && (
                <div className="h-4 w-4 rounded-full border border-slate-700 bg-slate-800" />
              )}
              <span className={`font-medium ${
                step.status === 'running' ? 'text-teal-400' :
                step.status === 'completed' ? 'text-slate-300' :
                step.status === 'failed' ? 'text-rose-400' : 'text-slate-500'
              }`}>
                {step.label}
              </span>
            </div>
            
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded font-mono ${
              step.status === 'running' ? 'bg-teal-950 text-teal-400' :
              step.status === 'completed' ? 'bg-emerald-950 text-emerald-400' :
              step.status === 'failed' ? 'bg-rose-950 text-rose-400' : 'bg-slate-850 text-slate-600'
            }`}>
              {step.status.toUpperCase()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
