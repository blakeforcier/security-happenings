"use client"

import { useState } from "react"
import { Shield, ShieldAlert, ShieldCheck, Mail, GitCommit, CopyX } from "lucide-react"
import { parseEmailHeaders, EmailAnalysisResult } from "@/lib/email-parser"

export default function EmailHeadersPage() {
    const [rawInput, setRawInput] = useState("")
    const [isParsing, setIsParsing] = useState(false)
    const [result, setResult] = useState<EmailAnalysisResult | null>(null)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)

    const handleAnalyze = async () => {
        if (!rawInput.trim()) {
            setErrorMsg('Please paste raw email headers.')
            return
        }

        setErrorMsg(null)
        setIsParsing(true)
        try {
            // Slight delay for UX
            await new Promise(r => setTimeout(r, 600))
            const parsed = parseEmailHeaders(rawInput)
            setResult(parsed)
        } catch (error) {
            console.error("Error parsing headers:", error)
            setErrorMsg(error instanceof Error ? error.message : "Failed to parse the headers. Ensure they are correctly formatted.")
        } finally {
            setIsParsing(false)
        }
    }

    const clearInput = () => {
        setRawInput("");
        setResult(null);
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100 flex items-center gap-3">
                        <Mail className="h-8 w-8 text-cyan-500" />
                        Email Header Analyzer
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">Trace routing hops and validate sender authentication to detect spoofing.</p>
                </div>
            </div>

            {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl flex items-center gap-3 text-red-500">
                    <ShieldAlert className="h-5 w-5" />
                    <p className="text-sm font-medium">{errorMsg}</p>
                </div>
            )}

            {!result && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
                        <h2 className="text-sm font-bold text-slate-200">Paste Raw Internet Headers</h2>
                        <button onClick={clearInput} className="text-slate-500 hover:text-slate-300">
                            <CopyX className="h-4 w-4" />
                        </button>
                    </div>
                    <div className="p-4">
                        <textarea
                            value={rawInput}
                            onChange={(e) => setRawInput(e.target.value)}
                            placeholder="Return-Path: <bounce@example.com>&#10;Received: from mail.example.com (mail.example.com. [192.168.1.1])&#10;Authentication-Results: mx.google.com; spf=pass ...&#10;..."
                            className="w-full h-64 bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-xs text-slate-300 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition resize-y"
                        />
                        <div className="mt-4 flex justify-end">
                            <button
                                onClick={handleAnalyze}
                                disabled={isParsing || !rawInput.trim()}
                                className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                            >
                                {isParsing ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Analyzing Details...
                                    </>
                                ) : (
                                    <>
                                        <Shield className="w-4 h-4" />
                                        Analyze Headers
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {result && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                        <h2 className="text-lg font-bold text-slate-200">Analysis Complete</h2>
                        <button
                            onClick={() => setResult(null)}
                            className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md border border-slate-700 transition"
                        >
                            Analyze Another
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Column: Security & Metadata */}
                        <div className="lg:col-span-1 space-y-6">

                            {/* Authentication Status */}
                            <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
                                <div className="p-3 border-b border-slate-800 bg-slate-950/50 font-bold text-slate-200 text-sm">
                                    Authentication (Spoof Checks)
                                </div>
                                <div className="p-4 space-y-4">
                                    <AuthDisplay label="SPF" status={result.authentication.spf} desc="Sender IP Authorized" />
                                    <AuthDisplay label="DKIM" status={result.authentication.dkim} desc="Cryptographic Signature Valid" />
                                    <AuthDisplay label="DMARC" status={result.authentication.dmarc} desc="Domain Alignment Policy" />
                                </div>
                            </div>

                            {/* Threat Intelligence Insights */}
                            {(result.anomalies.critical.length > 0 || result.anomalies.warning.length > 0) && (
                                <div className={`rounded-xl border border-red-500/20 bg-red-500/5 p-4`}>
                                    <h3 className="text-red-400 font-bold text-sm tracking-wider flex items-center gap-2 mb-3">
                                        <ShieldAlert className="h-4 w-4" />
                                        Security Alerts
                                    </h3>
                                    <ul className="space-y-2">
                                        {result.anomalies.critical.map((msg, i) => (
                                            <li key={`crit-${i}`} className="text-red-400 text-xs flex gap-2">
                                                <span className="font-bold">CRITICAL:</span> {msg}
                                            </li>
                                        ))}
                                        {result.anomalies.warning.map((msg, i) => (
                                            <li key={`warn-${i}`} className="text-amber-400 text-xs flex gap-2">
                                                <span className="font-bold">WARNING:</span> {msg}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Metadata */}
                            <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
                                <div className="p-3 border-b border-slate-800 bg-slate-950/50 font-bold text-slate-200 text-sm">
                                    Envelope Metadata
                                </div>
                                <div className="p-4 text-xs font-mono space-y-3">
                                    <MetaRow label="From" value={result.metadata.from} />
                                    <MetaRow label="To" value={result.metadata.to} />
                                    <MetaRow label="Return-Path" value={result.metadata.returnPath} highlight={result.metadata.returnPath !== result.metadata.from} />
                                    <MetaRow label="Subject" value={result.metadata.subject} />
                                    <MetaRow label="Date" value={result.metadata.date} />
                                </div>
                            </div>

                        </div>

                        {/* Right Column: Routing Hops */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
                                <div className="p-3 border-b border-slate-800 bg-slate-950/50 font-bold text-slate-200 text-sm flex items-center gap-2">
                                    <GitCommit className="h-4 w-4 text-cyan-500" />
                                    Routing Hops (Received Trace)
                                </div>
                                <div className="p-4">
                                    <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-800 before:to-transparent">
                                        {result.routing.map((hop, index) => (
                                            <div key={hop.hop} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                                <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-950 bg-slate-800 text-slate-400 group-[.is-active]:bg-cyan-900 group-[.is-active]:text-cyan-400 group-[.is-active]:border-cyan-500/30 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-bold text-xs">
                                                    #{hop.hop}
                                                </div>
                                                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-slate-900 border border-slate-800 p-3 rounded-lg shadow">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <div className="font-bold text-slate-200 text-xs">Hop {hop.hop} {index === 0 ? '(Originating)' : index === result.routing.length - 1 ? '(Final Dest)' : ''}</div>
                                                        <time className="text-[10px] font-mono text-slate-500">{hop.time}</time>
                                                    </div>
                                                    <div className="text-xs text-slate-400 font-mono space-y-1">
                                                        <div><span className="text-slate-500">From:</span> {hop.from}</div>
                                                        <div><span className="text-slate-500">By:</span> {hop.by}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {result.routing.length === 0 && (
                                        <div className="text-center text-slate-500 text-sm py-8">
                                            No &apos;Received&apos; headers found to trace routing.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

function AuthDisplay({ label, status, desc }: { label: string, status: string, desc: string }) {
    let Icon = Shield;
    let colorClass = "text-slate-500 bg-slate-900";
    const statusText = status;

    if (status === 'PASS') {
        Icon = ShieldCheck;
        colorClass = "text-green-500 bg-green-500/10 border-green-500/20";
    } else if (status === 'FAIL') {
        Icon = ShieldAlert;
        colorClass = "text-red-500 bg-red-500/10 border-red-500/20";
    } else if (status === 'SOFTFAIL') {
        Icon = ShieldAlert;
        colorClass = "text-amber-500 bg-amber-500/10 border-amber-500/20";
    }

    return (
        <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg border ${colorClass}`}>
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-200 text-sm">{label}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${colorClass} border-none`}>
                        {statusText}
                    </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
            </div>
        </div>
    );
}

function MetaRow({ label, value, highlight = false }: { label: string, value: string, highlight?: boolean }) {
    return (
        <div className="flex flex-col">
            <span className="text-slate-500 mb-0.5">{label}</span>
            <span className={`break-all ${highlight ? 'text-amber-400 font-bold' : 'text-slate-300'}`}>
                {value || 'Not present'}
            </span>
        </div>
    );
}
