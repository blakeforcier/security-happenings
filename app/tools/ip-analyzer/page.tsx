"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input" // Need to create this
import { Button } from "@/components/ui/button"
import { Search, MapPin, Globe, Shield, Server } from "lucide-react"
import api from "@/lib/api" // We'll create a simple axios wrapper

// Need to create Input component first? 
// Actually I'll use standard input with classnames to avoid dependency block, 
// or I can create components/ui/input.tsx next. 
// For now, I'll put a placeholder Input component or just HTML input.

export default function IPAnalyzer() {
    const [ip, setIp] = useState("")
    const [result, setResult] = useState<any>(null)
    const [loading, setLoading] = useState(false)

    const analyzeIp = async () => {
        setLoading(true)
        // Simulate API call
        setTimeout(() => {
            setResult({
                ip: ip,
                location: "Mountain View, CA, US",
                asn: "AS15169 Google LLC",
                reputation: "Clean",
                score: 0,
                abuseReports: 0,
                ports: [80, 443]
            })
            setLoading(false)
        }, 1000)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-slate-100">IP Analyzer</h1>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Analyze Address</CardTitle>
                    <CardDescription>Enter an IP address to retrieve geolocation, reputation, and ASN data.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            placeholder="e.g. 8.8.8.8"
                            className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                            value={ip}
                            onChange={(e) => setIp(e.target.value)}
                        />
                        <Button onClick={analyzeIp} disabled={loading || !ip}>
                            {loading ? "Scanning..." : <><Search className="mr-2 h-4 w-4" /> Scan</>}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {result && (
                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center"><Globe className="mr-2 h-5 w-5 text-cyan-500" /> Geolocation</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex justify-between border-b border-slate-800 pb-2">
                                <span className="text-slate-400">Location</span>
                                <span className="text-slate-200">{result.location}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-800 pb-2">
                                <span className="text-slate-400">ASN</span>
                                <span className="text-slate-200">{result.asn}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center"><Shield className="mr-2 h-5 w-5 text-cyan-500" /> Threat Intel</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <div className="flex justify-between border-b border-slate-800 pb-2">
                                <span className="text-slate-400">Reputation</span>
                                <span className="text-green-500 font-bold">{result.reputation}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-800 pb-2">
                                <span className="text-slate-400">Abuse Reports</span>
                                <span className="text-slate-200">{result.abuseReports}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-800 pb-2">
                                <span className="text-slate-400">Risk Score</span>
                                <span className="text-slate-200">{result.score}/100</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}
