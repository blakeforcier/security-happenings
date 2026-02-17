"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { mockIncidents, Incident } from "@/lib/incidents"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PlaybookCard } from "@/components/incidents/playbook-card"
import { AlertCircle, User, Calendar, Shield, ArrowLeft, Plus } from "lucide-react"
import Link from "next/link"

export default function CaseDetailPage() {
    const params = useParams()
    const id = params.id
    // In a real app we'd fetch from API, but here we find in mock data
    const initialIncident = mockIncidents.find(i => i.id === id)
    const [incident, setIncident] = useState<Incident | undefined>(initialIncident)

    if (!incident) {
        return <div className="p-8 text-center text-slate-400">Case not found.</div>
    }

    return (
        <div className="space-y-6">
            <Link href="/incidents" className="flex items-center text-sm text-slate-400 hover:text-cyan-400 mb-4 transition-colors">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
            </Link>

            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-3xl font-bold text-slate-100">{incident.id}</h1>
                        <span className={`px-2 py-1 rounded text-xs font-bold border ${incident.severity === 'Critical' ? 'bg-red-950 text-red-400 border-red-900' :
                                incident.severity === 'High' ? 'bg-orange-950 text-orange-400 border-orange-900' :
                                    'bg-slate-800 text-slate-400 border-slate-700'
                            }`}>
                            {incident.severity}
                        </span>
                        <span className="px-2 py-1 rounded text-xs font-bold bg-slate-800 text-cyan-400 border border-slate-700">
                            {incident.status}
                        </span>
                    </div>
                    <h2 className="text-xl text-slate-300">{incident.title}</h2>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="border-red-900 text-red-500 hover:bg-red-950 hover:text-red-400">Close Case</Button>
                    <Button className="bg-cyan-600 hover:bg-cyan-700">Save Changes</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Details & Playbook */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader><CardTitle className="text-sm text-slate-400">Description</CardTitle></CardHeader>
                        <CardContent className="text-slate-200 leading-relaxed">
                            {incident.description}
                        </CardContent>
                    </Card>

                    {incident.playbook ? (
                        <PlaybookCard
                            playbook={incident.playbook}
                            onUpdate={(updatedPlaybook) => setIncident({ ...incident, playbook: updatedPlaybook })}
                        />
                    ) : (
                        <Card className="bg-slate-900/50 border-slate-800 border-dashed">
                            <CardContent className="p-8 text-center text-slate-500">
                                No playbook assigned. <Button variant="link" className="text-cyan-500">Add Playbook</Button>
                            </CardContent>
                        </Card>
                    )}

                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-sm text-slate-400">Case Notes</CardTitle>
                            <Button size="sm" variant="ghost" className="h-6 w-6 p-0"><Plus className="h-4 w-4" /></Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {incident.notes.map((note, i) => (
                                <div key={i} className="flex gap-4">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-cyan-500">
                                        {note.author.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-sm font-bold text-slate-200">{note.author}</span>
                                            <span className="text-xs text-slate-500">{note.date}</span>
                                        </div>
                                        <p className="text-sm text-slate-400">{note.text}</p>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Metadata & Evidence */}
                <div className="space-y-6">
                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader><CardTitle className="text-sm text-slate-400">Details</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center text-slate-400"><User className="mr-2 h-4 w-4" /> Assignee</div>
                                <span className="text-sm text-slate-200">{incident.assignee}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center text-slate-400"><Calendar className="mr-2 h-4 w-4" /> Created</div>
                                <span className="text-sm text-slate-200">{incident.created_at}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center text-slate-400"><Shield className="mr-2 h-4 w-4" /> Policy</div>
                                <span className="text-sm text-slate-200">Corp-IT-Sec-04</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-slate-900/50 border-slate-800">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-sm text-slate-400">Evidence Locker</CardTitle>
                            <Button size="sm" variant="ghost" className="h-6 w-6 p-0"><Plus className="h-4 w-4" /></Button>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {incident.evidence.length === 0 && <p className="text-sm text-slate-500 italic">No evidence collected.</p>}
                            {incident.evidence.map(ev => (
                                <div key={ev.id} className="p-2 rounded bg-slate-950 border border-slate-800">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-bold text-cyan-500">{ev.type}</span>
                                        <span className="text-xs text-slate-500">#{ev.id}</span>
                                    </div>
                                    <div className="font-mono text-xs text-slate-300 break-all">{ev.value}</div>
                                    {ev.notes && <div className="text-xs text-slate-500 mt-1 border-t border-slate-800 pt-1">{ev.notes}</div>}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
