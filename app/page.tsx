
import { MOCK_SECURITY_EVENTS } from '../lib/mock-data';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 p-6 flex justify-between items-center">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <span className="text-emerald-500">🛡️</span> Security Happenings
        </h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 rounded bg-slate-700 text-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Pipeline: ACTIVE
          </div>
          <div className="text-xs text-slate-400">
            v0.1.0-alpha
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 max-w-7xl mx-auto">

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="text-slate-400 text-sm font-medium">Critical Issues</h3>
            <p className="text-3xl font-bold text-red-500 mt-2">1</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="text-slate-400 text-sm font-medium">Open Alerts</h3>
            <p className="text-3xl font-bold text-amber-500 mt-2">3</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="text-slate-400 text-sm font-medium">Systems Monitored</h3>
            <p className="text-3xl font-bold text-emerald-500 mt-2">128</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
            <h3 className="text-slate-400 text-sm font-medium">Last Scan</h3>
            <p className="text-3xl font-bold text-blue-400 mt-2">2m ago</p>
          </div>
        </div>

        {/* Alerts List */}
        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
          <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-slate-200">Latest Intelligence</h2>
            <button className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded transition">Refresh Feed</button>
          </div>

          <div className="divide-y divide-slate-700">
            {MOCK_SECURITY_EVENTS.map((event) => (
              <div key={event.id} className="p-4 hover:bg-slate-700/50 transition">
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 text-xs rounded font-bold ${event.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        event.severity === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                          event.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-100 border border-yellow-500/30' :
                            'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}>
                      {event.severity}
                    </span>
                    <h3 className="font-medium text-slate-100">{event.title}</h3>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">{event.timestamp.split('T')[0]}</span>
                </div>
                <p className="text-sm text-slate-400 mt-1">{event.description}</p>
                <div className="mt-2 text-xs text-slate-500 flex items-center gap-2">
                  <span className="font-semibold text-slate-600 uppercase tracking-wider">Source:</span>
                  {event.source}
                  <span className="mx-1">•</span>
                  <span className="font-mono text-slate-600">ID: {event.id}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}
