"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { ThreatItem } from "@/lib/intel"
import { SearchResults } from "@/components/intel/search-results"
import { getIntelData } from "@/app/actions/intel"

export default function IntelPage() {
    const [query, setQuery] = useState("")
    const [allItems, setAllItems] = useState<ThreatItem[]>([])
    const [filteredItems, setFilteredItems] = useState<ThreatItem[]>([])
    const [loading, setLoading] = useState(true)

    // Fetch data on load using Server Action
    useEffect(() => {
        async function loadData() {
            try {
                const data = await getIntelData()
                setAllItems(data)
                setFilteredItems(data)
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
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100">Threat Search Engine</h1>
                    <p className="text-sm text-slate-400">Aggregating CISA, BleepingComputer, Hacker News</p>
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
