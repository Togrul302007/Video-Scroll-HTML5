import React from 'react';
import { EventLogEntry } from '../types';
import { Terminal, Trash2 } from 'lucide-react';

interface EventLogPanelProps {
  logs: EventLogEntry[];
  onClear: () => void;
}

export const EventLogPanel: React.FC<EventLogPanelProps> = ({ logs, onClear }) => {
  const getTypeColor = (type: EventLogEntry['type']) => {
    switch (type) {
      case 'scroll':
        return 'text-black bg-white font-bold';
      case 'seek':
        return 'text-black bg-[#4A90E2] font-bold';
      case 'idle':
        return 'text-emerald-300 bg-emerald-500/20 border border-emerald-500/50';
      case 'buffer':
        return 'text-amber-300 bg-amber-500/20 border border-amber-500/50';
      case 'error':
        return 'text-rose-300 bg-rose-500/20 border border-rose-500/50';
      case 'intersect':
        return 'text-purple-300 bg-purple-500/20 border border-purple-500/50';
      default:
        return 'text-white/60 bg-white/10';
    }
  };

  return (
    <div className="bg-[#0F0F0F] border-2 border-white/20 p-4 text-white font-mono text-xs shadow-2xl flex flex-col h-64">
      <div className="flex items-center justify-between pb-2 border-b border-white/10 mb-2">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-[#4A90E2]" />
          <span className="font-bold uppercase tracking-wider text-white text-[11px]">EVENT STREAM</span>
          <span className="text-[9px] bg-black text-white/50 px-2 py-0.5 border border-white/10">
            {logs.length} EV
          </span>
        </div>
        <button
          onClick={onClear}
          className="text-white/60 hover:text-white p-1 hover:bg-white/10 transition flex items-center space-x-1 uppercase text-[10px]"
          title="Clear Log History"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>CLEAR</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        {logs.length === 0 ? (
          <div className="text-white/30 text-center py-10 uppercase text-[10px] tracking-widest">
            Awaiting scroll or scrub events...
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="flex items-start space-x-2 p-1.5 bg-black border border-white/10 text-[10px] leading-tight"
            >
              <span className="text-white/40 shrink-0">{log.timestamp}</span>
              <span className={`px-1.5 py-0.5 text-[8px] uppercase tracking-wider shrink-0 ${getTypeColor(log.type)}`}>
                {log.type}
              </span>
              <span className="text-white/80 font-sans truncate flex-1">{log.message}</span>
              {log.detail && <span className="text-white/40 text-[9px] shrink-0">{log.detail}</span>}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

