"use client"

import { useState, useEffect } from "react"
import { getIntelData } from "@/app/actions/intel"
import { ThreatItem } from "@/lib/intel"
import { Shield, AlertTriangle, Crosshair, Activity, RefreshCw } from "lucide-react"
import { mockIncidents } from "@/lib/incidents"

export default function Home() {
  const [intelData, setIntelData] = useState<ThreatItem[]>([])
  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null)

  const fetchIntel = async () => {
    setLoading(true)
    try {
      const data = await getIntelData()
      setIntelData(data.slice(0, 10)) // Top 10 most recent
      setLastRefresh(new Date())
    } catch (e) {
      console.error("Failed to fetch intel for dashboard", e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIntel()
  }, [])

  const activeIncidents = mockIncidents.filter(i => i.status !== 'Closed')
  const criticalIncidents = activeIncidents.filter(i => i.severity === 'Critical')
  const cisaKevCount = intelData.filter(i => i.source === 'CISA_KEV').length

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100 flex items-center gap-3">
            <Shield className="h-8 w-8 text-cyan-500" />
            Command Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">Live Security Operations Overview</p>
        </div>
        <div className="flex items-center gap-3 bg-slate-900/50 p-2 rounded-lg border border-slate-800">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-medium text-emerald-400">Sensors Active</span>
          </div>
          {lastRefresh && (
            <span className="text-xs text-slate-500 font-mono">
              Sync: {lastRefresh.toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 backdrop-blur-sm relative overflow-hidden group hover:border-red-500/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <AlertTriangle className="h-16 w-16 text-red-500" />
          </div>
          <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Critical Incidents</h3>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-4xl font-black text-red-400 tracking-tighter">{criticalIncidents.length}</p>
          </div>
        </div>

        <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 backdrop-blur-sm relative overflow-hidden group hover:border-amber-500/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity className="h-16 w-16 text-amber-500" />
          </div>
          <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Active Cases</h3>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-4xl font-black text-amber-400 tracking-tighter">{activeIncidents.length}</p>
          </div>
        </div>

        <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 backdrop-blur-sm relative overflow-hidden group hover:border-purple-500/30 transition-colors">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Crosshair className="h-16 w-16 text-purple-500" />
          </div>
          <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">New KEV Entries</h3>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-4xl font-black text-purple-400 tracking-tighter">{cisaKevCount}</p>
            <span className="text-xs text-slate-500">recent</span>
          </div>
        </div>

        <div className="bg-emerald-950/20 p-5 rounded-xl border border-emerald-900/30 backdrop-blur-sm relative overflow-hidden">
          <h3 className="text-emerald-500/70 text-xs font-bold uppercase tracking-wider">System Status</h3>
          <div className="mt-4 flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Intel Feeds</span>
              <span className="text-emerald-400 font-mono">OK</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">EDR Integration</span>
              <span className="text-emerald-400 font-mono">OK</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Intel Feed */}
      <div className="bg-slate-900/50 rounded-xl border border-slate-800 backdrop-blur-sm shadow-xl">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Global Threat Feed</h2>
          <button
            onClick={fetchIntel}
            disabled={loading}
            className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-md transition-all border border-slate-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Syncing...' : 'Sync Feed'}
          </button>
        </div>

        <div className="p-0">
          {loading && intelData.length === 0 ? (
            <div className="p-12 flex flex-col items-center justify-center text-slate-500 space-y-4">
              <div className="relative">
                <div className="absolute inset-0 border-t-2 border-cyan-500 rounded-full animate-spin"></div>
                <Shield className="h-8 w-8 text-cyan-900/50 m-2" />
              </div>
              <p className="text-sm animate-pulse tracking-widest uppercase">Aggregating Intel...</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/50">
              {intelData.map((item) => (
                <a
                  key={item.id}
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-4 hover:bg-slate-800/40 transition-colors group cursor-pointer"
                >
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 pt-1">
                      {item.source === 'CISA_KEV' ? (
                        <div className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                      ) : item.source === 'CISA_ADVISORY' ? (
                        <div className="h-2 w-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-cyan-500/50" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="text-sm font-semibold text-slate-200 group-hover:text-cyan-400 transition-colors truncate pr-4">
                          {item.title}
                        </h3>
                        <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          {item.publishedDate.split('T')[0]}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${item.source.includes('CISA') ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                            'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                          {item.source.replace('_', ' ')}
                        </span>
                        {item.tags?.slice(0, 2).map(tag => (
                          <span key={tag} className="text-[10px] text-slate-500 font-mono">#{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="p-3 bg-slate-950/50 border-t border-slate-800 text-center">
          <a href="/intel" className="text-xs text-cyan-500 hover:text-cyan-400 font-medium tracking-wide">
            View Full Intelligence Feed →
          </a>
        </div>
      </div>
    </div>
  )
}
