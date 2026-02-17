"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { analyzeHeaders, HeaderResult } from "@/app/actions/tools"
import { ShieldCheck, ShieldAlert, Shield } from "lucide-react"

export default function HeadersPage() {
    const [url, setUrl] = useState("")
    const [results, setResults] = useState<HeaderResult[]>([])
    const [loading, setLoading] = useState(false)

    const handleAnalyze = async () => {
        if (!url) return;
        setLoading(true);
        const res = await analyzeHeaders(url);
        setResults(res);
        setLoading(false);
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-100">HTTP Header Analyzer</h1>
                <p className="text-sm text-slate-400">Check for missing security headers and configuration risks.</p>
            </div>

            <div className="flex gap-2">
                <Input
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="bg-slate-900 border-slate-700"
                    onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                />
                <Button onClick={handleAnalyze} disabled={loading} className="bg-cyan-600 hover:bg-cyan-700">
                    {loading ? "Scanning..." : "Analyze"}
                </Button>
            </div>

            <div className="grid gap-4">
                {results.map((r, i) => (
                    <Card key={i} className={`border-l-4 ${r.status === 'good' ? 'border-l-green-500 bg-green-900/10' :
                            r.status === 'bad' ? 'border-l-red-500 bg-red-900/10' :
                                'border-l-yellow-500 bg-yellow-900/10'
                        }`}>
                        <CardContent className="pt-4 pb-4 flex items-start gap-4">
                            {r.status === 'good' ? <ShieldCheck className="text-green-500 h-6 w-6 mt-1" /> :
                                r.status === 'bad' ? <ShieldAlert className="text-red-500 h-6 w-6 mt-1" /> :
                                    <Shield className="text-yellow-500 h-6 w-6 mt-1" />
                            }
                            <div>
                                <h3 className="font-bold text-slate-200">{r.header}</h3>
                                <p className="font-mono text-sm text-slate-300 mt-1">{r.value}</p>
                                {r.recommendation && (
                                    <p className="text-xs text-slate-400 mt-2 italic">Recommendation: {r.recommendation}</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
