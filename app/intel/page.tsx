"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { ThreatItem } from "@/lib/intel"
import { SearchResults } from "@/components/intel/search-results"
import { getIntelData } from "@/app/actions/intel"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus, Info } from "lucide-react"

export default function IntelPage() {
    const [query, setQuery] = useState("")
    const [allItems, setAllItems] = useState<ThreatItem[]>([])
    const [filteredItems, setFilteredItems] = useState<ThreatItem[]>([])
    const [marketData, setMarketData] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadData() {
            try {
                const [intel, markets] = await Promise.all([
                    getIntelData(),
                    fetch("/api/markets").then(r => r.json())
                ])
                setAllItems(intel)
                setFilteredItems(intel)
                if (markets.marketwizard) setMarketData(markets.marketwizard)
            } catch (e) {
                console.error("Failed to load data", e)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [])
    // Filter logic
    useEffect(() => {
        if (!query) {
            setFilteredItems(allItems)
            return
        }
        const lowerQ = query.toLowerCase()
        const filtered = allItems.filter(item =>
            item.title.toLowerCase().includes(lowerQ) ||
            (item.summary && item.summary.toLowerCase().includes(lowerQ)) ||
            item.id.toLowerCase().includes(lowerQ)
        )
        setFilteredItems(filtered)
    }, [query, allItems])
    return (
        <div className="space-y-6">
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100">Intelligence Dashboard</h1>
                    <p className="text-sm text-slate-400">Security Threats & Market Analytics</p>
                </div>
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-500" />
                    <Input
                        placeholder="Search CVEs, products, or threats..."
                        className="pl-8 bg-slate-900 border-slate-800 focus:ring-cyan-500 text-slate-100"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Market Wizard Section */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                {marketData.map((asset) => (
                    <Card key={asset.ticker} className="border-slate-800 bg-slate-950/40">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 px-4 pt-4">
                            <CardTitle className="text-xs font-bold text-slate-100">{asset.ticker}</CardTitle>
                            {asset.trend?.includes("Bullish") ? (
                                <TrendingUp className="h-3 w-3 text-emerald-500" />
                            ) : asset.trend?.includes("Bearish") ? (
                                <TrendingDown className="h-3 w-3 text-red-500" />
                            ) : (
                                <Minus className="h-3 w-3 text-slate-500" />
                            )}
                        </CardHeader>
                        <CardContent className="px-4 pb-4">
                            <div className="flex items-center justify-between">
                                <div className="text-lg font-bold text-slate-200">${asset.price}</div>
                                <div className="flex items-center gap-1">
                                    <span className="text-[10px] text-slate-500 uppercase tracking-tighter">Confidence</span>
                                    <span className={`text-xs font-bold ${asset.confidence_score >= 7 ? 'text-emerald-400' :
                                            asset.confidence_score >= 4 ? 'text-orange-400' :
                                                'text-slate-500'
                                        }`}>
                                        {asset.confidence_score}/10
                                    </span>
                                </div>
                            </div>
                            <div className="mt-1 flex items-center justify-between">
                                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${asset.rsi_status === 'Oversold' ? 'bg-emerald-900/30 text-emerald-400' :
                                    asset.rsi_status === 'Overbought' ? 'bg-red-900/30 text-red-400' :
                                        'bg-slate-800 text-slate-400'
                                    }`}>
                                    RSI {asset.technicals?.rsi}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                    TA: {asset.trend?.split(' ')[0]}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                </div>
            ) : (
                <SearchResults results={filteredItems} />
            )}
        </div>
    )
}
