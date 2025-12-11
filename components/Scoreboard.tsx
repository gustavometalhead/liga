import React from 'react';
import { Team, MatchTime, Competition } from '../types';
import { EditableText } from './EditableText';
import { EditableImage } from './EditableImage';

interface ScoreboardProps {
  homeTeam: Team;
  awayTeam: Team;
  time: MatchTime;
  competition: Competition;
  onUpdateHomeTeam: (updates: Partial<Team>) => void;
  onUpdateAwayTeam: (updates: Partial<Team>) => void;
  onUpdateCompetition: (updates: Partial<Competition>) => void;
  onUpdateTime: (updates: Partial<MatchTime>) => void;
  isReadOnly?: boolean;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  homeTeam,
  awayTeam,
  time,
  competition,
  onUpdateHomeTeam,
  onUpdateAwayTeam,
  onUpdateCompetition,
  onUpdateTime,
  isReadOnly = false
}) => {
  
  const formatTime = (val: number) => val.toString().padStart(2, '0');

  // Use Base64 for images so they can be sent over BroadcastChannel to the OBS window
  const handleImageUpload = (file: File, callback: (url: string) => void) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        callback(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const InteractiveWrapper = ({ children }: { children: React.ReactNode }) => {
    if (isReadOnly) return <div className="pointer-events-none">{children}</div>;
    return <>{children}</>;
  };

  return (
    <div className="w-full max-w-5xl mx-auto shadow-2xl rounded-lg overflow-hidden font-sans select-none ring-1 ring-black/5 bg-transparent">
      {/* Header Bar - Hidden in ReadOnly/OBS mode usually, but kept for style unless preferred otherwise. 
          For true broadcast look, we might keep it or make it transparent. 
          Let's keep the structure but maybe hide the 'Editable Preview' text in OBS. */}
      {!isReadOnly && (
        <div className="bg-[#1a222a] text-white text-sm font-bold tracking-wider py-1 px-4 uppercase flex justify-between items-center">
          <span>Live Match Scoreboard</span>
          <span className="text-xs text-gray-400">Editable Preview</span>
        </div>
      )}

      {/* Main Board Area */}
      <div className="flex flex-col md:flex-row h-auto md:h-[400px]">
        
        {/* Left Section: League/Competition (RED) */}
        <div className="w-full md:w-1/4 bg-liga-red flex flex-col items-center justify-center p-8 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none"></div>
            <InteractiveWrapper>
              <EditableImage
                src={competition.logoUrl}
                alt="Competition Logo"
                className="w-32 h-32 object-contain filter drop-shadow-lg"
                containerClassName="z-10"
                onImageUpload={(file) => handleImageUpload(file, (url) => onUpdateCompetition({ logoUrl: url }))}
              />
              <div className="mt-4 text-white text-2xl font-display font-bold uppercase text-center tracking-widest z-10">
                <EditableText 
                  value={competition.name} 
                  onChange={(val) => onUpdateCompetition({ name: val })} 
                />
              </div>
            </InteractiveWrapper>
        </div>

        {/* Center Section: Logos & Time (BLACK) */}
        <div className="w-full md:w-[35%] bg-liga-black flex flex-col relative border-t md:border-t-0 md:border-l border-white/10">
          
          {/* Home Logo Area (Top Half) */}
          <div className="flex-1 flex items-center justify-center p-6 border-b border-white/10">
             <InteractiveWrapper>
               <EditableImage
                src={homeTeam.logoUrl}
                alt={homeTeam.name}
                className="w-24 h-24 md:w-32 md:h-32 object-contain"
                onImageUpload={(file) => handleImageUpload(file, (url) => onUpdateHomeTeam({ logoUrl: url }))}
              />
            </InteractiveWrapper>
          </div>

          {/* Timer (Middle Absolute) */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 w-full text-center">
            <div className="bg-liga-black/90 backdrop-blur-sm py-2 px-6 rounded-lg border border-white/10 shadow-2xl inline-block">
               <div className="text-white font-display font-bold text-5xl md:text-6xl tracking-tighter tabular-nums leading-none flex items-center justify-center gap-1">
                 <InteractiveWrapper>
                   <EditableText 
                     value={formatTime(time.minutes)} 
                     onChange={(val) => onUpdateTime({ minutes: parseInt(val) || 0 })}
                   />
                   <span className="pb-2">:</span>
                   <EditableText 
                     value={formatTime(time.seconds)} 
                     onChange={(val) => onUpdateTime({ seconds: parseInt(val) || 0 })}
                   />
                 </InteractiveWrapper>
               </div>
               {time.extraTime > 0 && (
                 <div className="text-liga-red font-bold text-sm mt-1">
                   +{time.extraTime}
                 </div>
               )}
            </div>
          </div>

          {/* Away Logo Area (Bottom Half) */}
          <div className="flex-1 flex items-center justify-center p-6 border-t border-white/10">
            <InteractiveWrapper>
              <EditableImage
                src={awayTeam.logoUrl}
                alt={awayTeam.name}
                className="w-24 h-24 md:w-32 md:h-32 object-contain"
                onImageUpload={(file) => handleImageUpload(file, (url) => onUpdateAwayTeam({ logoUrl: url }))}
              />
            </InteractiveWrapper>
          </div>
        </div>

        {/* Right Section: Scores & Names (WHITE) */}
        <div className="w-full md:w-[40%] bg-white flex flex-col border-t md:border-t-0 md:border-l border-gray-200">
          
          {/* Home Team Details */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
             <div className="font-display font-bold text-7xl md:text-9xl text-liga-black leading-none -mb-2">
                <InteractiveWrapper>
                  <EditableText 
                    value={homeTeam.score} 
                    type="number"
                    onChange={(val) => onUpdateHomeTeam({ score: parseInt(val) || 0 })} 
                  />
                </InteractiveWrapper>
             </div>
             <div className="text-liga-black font-bold text-xl md:text-2xl uppercase tracking-wider text-center max-w-[80%]">
                <InteractiveWrapper>
                  <EditableText 
                    value={homeTeam.name} 
                    onChange={(val) => onUpdateHomeTeam({ name: val })} 
                  />
                </InteractiveWrapper>
             </div>
          </div>

          {/* Divider */}
          <div className="h-px w-full bg-gray-200 mx-auto"></div>

          {/* Away Team Details */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 relative">
             <div className="font-display font-bold text-7xl md:text-9xl text-liga-black leading-none -mb-2">
                <InteractiveWrapper>
                  <EditableText 
                    value={awayTeam.score} 
                    type="number"
                    onChange={(val) => onUpdateAwayTeam({ score: parseInt(val) || 0 })} 
                  />
                </InteractiveWrapper>
             </div>
             <div className="text-liga-black font-bold text-xl md:text-2xl uppercase tracking-wider text-center max-w-[80%]">
                <InteractiveWrapper>
                  <EditableText 
                    value={awayTeam.name} 
                    onChange={(val) => onUpdateAwayTeam({ name: val })} 
                  />
                </InteractiveWrapper>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};