import React, { useState, useEffect, useRef } from 'react';
import { Team, MatchTime, Competition } from './types';
import { Scoreboard } from './components/Scoreboard';
import { ControlPanel } from './components/ControlPanel';
import { Monitor, ExternalLink, Copy } from 'lucide-react';

const BROADCAST_CHANNEL_NAME = 'scoreboard-app-sync';

const App: React.FC = () => {
  // Check if we are in OBS Mode (Read Only, Transparent Background)
  const isOBS = new URLSearchParams(window.location.search).has('obs');

  // --- State Initialization ---
  const [competition, setCompetition] = useState<Competition>({
    name: 'RFEF',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/RFEF_logo_2021.svg/512px-RFEF_logo_2021.svg.png'
  });

  const [homeTeam, setHomeTeam] = useState<Team>({
    id: 'home',
    name: 'Real Madrid',
    score: 0,
    logoUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/1200px-Real_Madrid_CF.svg.png'
  });

  const [awayTeam, setAwayTeam] = useState<Team>({
    id: 'away',
    name: 'Celta Vigo',
    score: 0,
    logoUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/1/12/RC_Celta_de_Vigo_logo.svg/1200px-RC_Celta_de_Vigo_logo.svg.png'
  });

  const [time, setTime] = useState<MatchTime>({
    minutes: 0,
    seconds: 0,
    isRunning: false,
    extraTime: 0
  });

  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);

  // --- Synchronization Logic ---
  
  // 1. Setup Channel Listener
  useEffect(() => {
    broadcastChannelRef.current = new BroadcastChannel(BROADCAST_CHANNEL_NAME);

    broadcastChannelRef.current.onmessage = (event) => {
      const { type, payload } = event.data;
      
      if (type === 'SYNC_STATE') {
        // Apply received state updates
        if (payload.homeTeam) setHomeTeam(payload.homeTeam);
        if (payload.awayTeam) setAwayTeam(payload.awayTeam);
        if (payload.competition) setCompetition(payload.competition);
        if (payload.time) setTime(payload.time);
      }
    };

    // If we are the OBS window, ask for the current state immediately upon load
    if (isOBS) {
      broadcastChannelRef.current.postMessage({ type: 'REQUEST_SYNC' });
    }

    return () => {
      broadcastChannelRef.current?.close();
    };
  }, [isOBS]);

  // 2. Setup Sync Responder (Controller side only)
  // We use a separate effect and a Ref to access current state without stale closures
  const stateRef = useRef({ homeTeam, awayTeam, competition, time });
  useEffect(() => {
    stateRef.current = { homeTeam, awayTeam, competition, time };
  }, [homeTeam, awayTeam, competition, time]);

  useEffect(() => {
    if (isOBS) return; // Only controller responds to sync requests

    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.onmessage = (event) => {
      if (event.data.type === 'REQUEST_SYNC') {
        channel.postMessage({
          type: 'SYNC_STATE',
          payload: stateRef.current
        });
      }
    };
    return () => channel.close();
  }, [isOBS]);


  // Function to broadcast state changes
  const broadcastState = (updates: any) => {
    if (isOBS) return;
    if (broadcastChannelRef.current) {
      broadcastChannelRef.current.postMessage({
        type: 'SYNC_STATE',
        payload: updates
      });
    }
  };

  // --- Timer Logic (Master Only) ---

  useEffect(() => {
    if (isOBS) return;

    let interval: number | undefined;

    if (time.isRunning) {
      interval = window.setInterval(() => {
        setTime(prev => {
          let newSeconds = prev.seconds + 1;
          let newMinutes = prev.minutes;

          if (newSeconds >= 60) {
            newSeconds = 0;
            newMinutes += 1;
          }

          const newTime = { ...prev, seconds: newSeconds, minutes: newMinutes };
          
          // Broadcast time every tick to keep OBS in sync
          broadcastState({ time: newTime });

          return newTime;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [time.isRunning, isOBS]);


  // --- State Wrappers with Broadcast ---

  const updateHomeTeam = (updates: Partial<Team>) => {
    setHomeTeam(prev => {
      const newState = { ...prev, ...updates };
      broadcastState({ homeTeam: newState });
      return newState;
    });
  };

  const updateAwayTeam = (updates: Partial<Team>) => {
    setAwayTeam(prev => {
      const newState = { ...prev, ...updates };
      broadcastState({ awayTeam: newState });
      return newState;
    });
  };

  const updateCompetition = (updates: Partial<Competition>) => {
    setCompetition(prev => {
      const newState = { ...prev, ...updates };
      broadcastState({ competition: newState });
      return newState;
    });
  };

  const updateTime = (updates: Partial<MatchTime>) => {
    setTime(prev => {
      const newState = { ...prev, ...updates };
      broadcastState({ time: newState });
      return newState;
    });
  };

  // --- Controller Handlers ---

  const handleToggleTimer = () => {
    const newState = { ...time, isRunning: !time.isRunning };
    setTime(newState);
    broadcastState({ time: newState });
  };

  const handleResetTimer = () => {
    const newState = { minutes: 0, seconds: 0, isRunning: false, extraTime: 0 };
    setTime(newState);
    broadcastState({ time: newState });
  };

  const handleScoreAdjust = (team: 'home' | 'away', delta: number) => {
    if (team === 'home') {
      const newScore = Math.max(0, homeTeam.score + delta);
      updateHomeTeam({ score: newScore });
    } else {
      const newScore = Math.max(0, awayTeam.score + delta);
      updateAwayTeam({ score: newScore });
    }
  };

  const handleOpenOBS = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('obs', 'true');
    window.open(url.toString(), '_blank', 'width=1280,height=720');
  };

  const copyOBSUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('obs', 'true');
    navigator.clipboard.writeText(url.toString());
    alert("OBS URL copied to clipboard! Add this as a Browser Source.");
  };

  // --- Render OBS View ---
  if (isOBS) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-transparent p-12">
        <Scoreboard
          homeTeam={homeTeam}
          awayTeam={awayTeam}
          time={time}
          competition={competition}
          onUpdateHomeTeam={updateHomeTeam}
          onUpdateAwayTeam={updateAwayTeam}
          onUpdateCompetition={updateCompetition}
          onUpdateTime={updateTime}
          isReadOnly={true} // Pure display mode
        />
      </div>
    );
  }

  // --- Render Controller View ---
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      
      <div className="w-full max-w-6xl space-y-8">
        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <div>
             <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
               <Monitor className="text-blue-600" /> 
               Broadcast Controller
             </h1>
             <p className="text-gray-500 text-sm mt-1">Manage scores and open the OBS output window.</p>
           </div>
           
           <div className="flex gap-3 mt-4 md:mt-0">
             <button 
               onClick={copyOBSUrl}
               className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-300 rounded-lg transition-colors"
             >
               <Copy size={16} /> Copy OBS URL
             </button>
             <button 
               onClick={handleOpenOBS}
               className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
             >
               <ExternalLink size={16} /> Open Output Window
             </button>
           </div>
        </div>

        {/* The Scoreboard Preview */}
        <div className="relative">
          <div className="absolute -top-6 left-4 bg-gray-800 text-white text-xs px-2 py-1 rounded-t-md font-bold uppercase tracking-wider">
            Live Preview
          </div>
          <Scoreboard
            homeTeam={homeTeam}
            awayTeam={awayTeam}
            time={time}
            competition={competition}
            onUpdateHomeTeam={updateHomeTeam}
            onUpdateAwayTeam={updateAwayTeam}
            onUpdateCompetition={updateCompetition}
            onUpdateTime={updateTime}
          />
        </div>

        {/* Controls */}
        <ControlPanel 
          isRunning={time.isRunning}
          onToggleTimer={handleToggleTimer}
          onResetTimer={handleResetTimer}
          onAdjustScore={handleScoreAdjust}
        />

        {/* Footer Instructions */}
        <div className="text-center text-sm text-gray-400 mt-12">
           <p>Changes made here are automatically synced to any open OBS/Output windows.</p>
        </div>
      </div>
    </div>
  );
};

export default App;