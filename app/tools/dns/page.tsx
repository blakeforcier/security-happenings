"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { lookupDns, DnsResult } from "@/app/actions/tools"
import { Search } from "lucide-react"

export default function DnsPage() {
    const [domain, setDomain] = useState("")
    const [results, setResults] = useState<DnsResult[]>([])
    const [loading, setLoading] = useState(false)

    const handleLookup = async () => {
        if (!domain) return;
        setLoading(true);
        const res = await lookupDns(domain);
        setResults(res);
        setLoading(false);
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-100">DNS Inspector</h1>
                <p className="text-sm text-slate-400">Query A, AAAA, MX, TXT, and NS records.</p>
            </div>

            <Card className="bg-slate-900/50 border-slate-800">
                <CardContent className="pt-6">
                    <div className="flex gap-2">
                        <Input
                            placeholder="example.com"
                            value={domain}
                            onChange={(e) => setDomain(e.target.value)}
                            className="bg-slate-900 border-slate-700"
                            onKeyDown={(e) => e.key === 'Enter' && handleLookup()}
                        />
                        <Button onClick={handleLookup} disabled={loading} className="bg-cyan-600 hover:bg-cyan-700">
                            {loading ? "querying..." : <><Search className="mr-2 h-4 w-4" /> Lookup</>}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {results.length > 0 && (
                <div className="grid gap-4">
                    {/* Handle Info/Error explicitly */}
                    {results.some(r => r.type === 'INFO' || r.type === 'ERROR') ? (
                        <Card className="bg-slate-900 border-slate-800">
                            <CardContent className="pt-6 text-slate-300">
                                {results[0].value}
                            </CardContent>
                        </Card>
                    ) : (
                        /* Group by Type */
                        ['A', 'AAAA', 'MX', 'NS', 'TXT'].map(type => {
                            const typeResults = results.filter(r => r.type === type);
                            if (typeResults.length === 0) return null;

                            return (
                                <Card key={type} className="bg-slate-900 border-slate-800">
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-mono text-cyan-400">{type} Records</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ul className="space-y-1">
                                            {typeResults.map((r, i) => (
                                                <li key={i} className="font-mono text-sm text-slate-300 border-b border-slate-800/50 last:border-0 pb-1 last:pb-0">
                                                    {r.value}
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            )
                        })
                    )}
                </div>
            )}
        </div>
    )
}
