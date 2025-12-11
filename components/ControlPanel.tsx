import React from 'react';
import { Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';

interface ControlPanelProps {
  isRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onAdjustScore: (team: 'home' | 'away', delta: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isRunning,
  onToggleTimer,
  onResetTimer,
  onAdjustScore
}) => {
  return (
    <div className="mt-8 bg-white p-6 rounded-xl shadow-lg border border-gray-200 w-full max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row gap-6 justify-between items-center">
        
        {/* Timer Controls */}
        <div className="flex items-center gap-4">
          <div className="text-sm font-bold text-gray-500 uppercase tracking-wide mr-2">Timer</div>
          <button
            onClick={onToggleTimer}
            className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold text-white transition-all transform active:scale-95 ${
              isRunning 
                ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-200' 
                : 'bg-green-600 hover:bg-green-700 shadow-green-200'
            } shadow-lg`}
          >
            {isRunning ? <><Pause size={18} /> Stop</> : <><Play size={18} /> Start</>}
          </button>
          <button
            onClick={onResetTimer}
            className="flex items-center gap-2 px-4 py-2 rounded-full font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <RotateCcw size={18} /> Reset
          </button>
        </div>

        {/* Quick Score Controls */}
        <div className="flex items-center gap-8">
          
          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-gray-400 uppercase">Home Score</span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => onAdjustScore('home', -1)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
              >
                <Minus size={14} />
              </button>
              <button 
                onClick={() => onAdjustScore('home', 1)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div className="w-px h-10 bg-gray-200"></div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-xs font-bold text-gray-400 uppercase">Away Score</span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => onAdjustScore('away', -1)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
              >
                <Minus size={14} />
              </button>
              <button 
                onClick={() => onAdjustScore('away', 1)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
