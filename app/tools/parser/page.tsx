"use client"

import { useState, useCallback } from "react"
import { Shield, UploadCloud, AlertTriangle, FileText, Activity } from "lucide-react"
import { parseLogFile, ParseResult } from "@/lib/log-parser"

export default function LogParserPage() {
    const [isDragging, setIsDragging] = useState(false)
    const [isParsing, setIsParsing] = useState(false)
    const [result, setResult] = useState<ParseResult | null>(null)

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragging(true)
        } else if (e.type === "dragleave") {
            setIsDragging(false)
        }
    }, [])

    const processFile = async (file: File) => {
        if (!file.name.endsWith('.log') && !file.name.endsWith('.txt')) {
            alert('Please upload a .log or .txt file.')
            return
        }

        setIsParsing(true)
        try {
            const text = await file.text()
            // Slight delay for UX to show "Parsing..." state for small files
            await new Promise(r => setTimeout(r, 500))
            const parsed = parseLogFile(text)
            setResult(parsed)
        } catch (error) {
            console.error("Error parsing file:", error)
            alert("Failed to parse the log file.")
        } finally {
            setIsParsing(false)
        }
    }

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0])
        }
    }, [])

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0])
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100 flex items-center gap-3">
                        <FileText className="h-8 w-8 text-cyan-500" />
                        Log Intelligence
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">Automated log parsing and threat heuristics</p>
                </div>
            </div>

            {!result && (
                <div
                    className={`border-2 border-dashed rounded-xl p-12 transition-all duration-200 ease-in-out text-center ${isDragging
                        ? 'border-cyan-500 bg-cyan-950/20'
                        : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900/80'
                        }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <div className="flex flex-col items-center justify-center space-y-4">
                        {isParsing ? (
                            <>
                                <div className="relative">
                                    <div className="absolute inset-0 border-t-2 border-cyan-500 rounded-full animate-spin"></div>
                                    <Activity className="h-12 w-12 text-cyan-500/50 m-2" />
                                </div>
                                <div className="text-lg font-bold text-slate-200">Parsing Log File...</div>
                                <p className="text-sm text-slate-400">Running threat heuristics engine</p>
                            </>
                        ) : (
                            <>
                                <div className={`p-4 rounded-full ${isDragging ? 'bg-cyan-900/50 text-cyan-400' : 'bg-slate-800 text-slate-400'}`}>
                                    <UploadCloud className="h-10 w-10" />
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-slate-200">Drag & Drop Log File</div>
                                    <p className="text-sm text-slate-400 mt-1">Supports standard Apache, Nginx, and generic .log formats</p>
                                </div>
                                <div className="text-xs font-mono text-slate-500">OR</div>
                                <label className="cursor-pointer">
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept=".log,.txt"
                                        onChange={handleFileInput}
                                    />
                                    <span className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md border border-slate-700 transition">
                                        Browse Files
                                    </span>
                                </label>
                            </>
                        )}
                    </div>
                </div>
            )}

            {result && (
                <div className="space-y-6">
                    {/* Insights Panel */}
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                        {/* Metrics Stack */}
                        <div className="space-y-4">
                            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 backdrop-blur-sm flex items-center justify-between">
                                <div>
                                    <h3 className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Lines Parsed</h3>
                                    <div className="mt-1 text-2xl font-black text-slate-200">{result.totalLines}</div>
                                </div>
                                <FileText className="h-8 w-8 text-slate-700" />
                            </div>
                            <div className={`p-4 rounded-xl border backdrop-blur-sm flex items-center justify-between ${result.anomalies.critical > 0 ? 'bg-red-500/10 border-red-500/20' : 'bg-slate-900/50 border-slate-800'}`}>
                                <div>
                                    <h3 className={`text-[10px] font-bold uppercase tracking-wider ${result.anomalies.critical > 0 ? 'text-red-400/80' : 'text-slate-500'}`}>
                                        Critical Threats
                                    </h3>
                                    <div className={`mt-1 text-2xl font-black ${result.anomalies.critical > 0 ? 'text-red-500' : 'text-slate-500'}`}>
                                        {result.anomalies.critical}
                                    </div>
                                </div>
                                <AlertTriangle className={`h-8 w-8 ${result.anomalies.critical > 0 ? 'text-red-500/50' : 'text-slate-800'}`} />
                            </div>
                        </div>

                        {/* Security Insights Summary */}
                        <div className="lg:col-span-3 bg-slate-900/50 p-5 rounded-xl border border-slate-800 backdrop-blur-sm flex flex-col">
                            <h3 className="text-cyan-400 text-[10px] font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                                <Shield className="h-3 w-3" />
                                Security AI Analysis
                            </h3>

                            <div className="flex-1 space-y-3 text-sm text-slate-300">
                                {result.anomalies.critical === 0 && result.anomalies.warning === 0 ? (
                                    <p className="text-emerald-400 font-medium">✅ No significant security threats detected in this log segment.</p>
                                ) : (
                                    <>
                                        {result.anomalies.critical > 0 && (
                                            <div className="flex items-start gap-2 bg-red-950/20 p-3 rounded-lg border border-red-900/30">
                                                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                                                <div>
                                                    <span className="font-bold text-red-400">High Risk Activity Detected:</span>
                                                    <p className="mt-1 text-slate-400 text-xs">The analyzer found {result.anomalies.critical} critical payload insertion attempts. These may include clear text SQL Injections, Cross-Site Scripting (XSS), or Path Traversal exploits targeting back-end services.</p>
                                                </div>
                                            </div>
                                        )}
                                        {result.anomalies.warning > 0 && (
                                            <div className="flex items-start gap-2 bg-amber-950/20 p-3 rounded-lg border border-amber-900/30">
                                                <Activity className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                                                <div>
                                                    <span className="font-bold text-amber-400">Suspicious Signatures:</span>
                                                    <p className="mt-1 text-slate-400 text-xs">Identified {result.anomalies.warning} warnings. These often correlate with automated vulnerability scanners (like sqlmap/nmap) probing for open endpoints or repeated authentication failures.</p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="mt-4 text-xs font-mono text-slate-400 border-t border-slate-800 pt-3">
                                            Unique Threats Flagged: {
                                                Array.from(new Set(result.entries.flatMap(e => e.flags))).join(', ') || 'None'
                                            }
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            onClick={() => setResult(null)}
                            className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md border border-slate-700 transition"
                        >
                            Upload Another File
                        </button>
                    </div>

                    {/* High Density Table Placeholder */}
                    <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
                        <div className="p-4 border-b border-slate-800 bg-slate-950/50">
                            <h2 className="text-sm font-bold text-slate-200">Parsed Log Data</h2>
                        </div>
                        <div className="overflow-x-auto max-h-[600px]">
                            <table className="w-full text-left text-sm whitespace-nowrap">
                                <thead className="text-[10px] text-slate-500 uppercase tracking-wider bg-slate-900 sticky top-0 z-10 border-b border-slate-800 shadow-sm">
                                    <tr>
                                        <th className="px-3 py-2">Severity</th>
                                        <th className="px-3 py-2">Timestamp</th>
                                        <th className="px-3 py-2">IP</th>
                                        <th className="px-3 py-2">Method</th>
                                        <th className="px-3 py-2">URL</th>
                                        <th className="px-3 py-2">Status</th>
                                        <th className="px-3 py-2">Flags</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/50">
                                    {result.entries.slice(0, 100).map((entry) => (
                                        <tr key={entry.id} className="hover:bg-slate-800/30 font-mono text-[11px] group">
                                            <td className="px-3 py-1.5">
                                                <span className={`px-1.5 py-0.5 rounded font-bold tracking-wider ${entry.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-500' :
                                                    entry.severity === 'WARNING' ? 'bg-amber-500/20 text-amber-500' :
                                                        'text-slate-500'
                                                    }`}>
                                                    {entry.severity.substring(0, 4)}
                                                </span>
                                            </td>
                                            <td className="px-3 py-1.5 text-slate-400">{entry.timestamp || '-'}</td>
                                            <td className="px-3 py-1.5 text-slate-300">{entry.ip || '-'}</td>
                                            <td className="px-3 py-1.5 text-emerald-400/80">{entry.method || '-'}</td>
                                            <td className="px-3 py-1.5 text-slate-300 max-w-[300px] truncate" title={entry.url || entry.raw}>
                                                {entry.url || entry.raw}
                                            </td>
                                            <td className="px-3 py-1.5 text-slate-400">{entry.status || '-'}</td>
                                            <td className="px-3 py-1.5">
                                                <div className="flex gap-1 flex-wrap">
                                                    {entry.flags.map((flag, idx) => (
                                                        <span key={idx} className="px-1.5 py-0.5 bg-red-900/30 text-red-400 rounded text-[9px] border border-red-900/50">
                                                            {flag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {result.entries.length > 100 && (
                                <div className="p-4 text-center text-xs text-slate-500 bg-slate-900/50">
                                    Showing first 100 lines for performance. (Total: {result.entries.length})
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
