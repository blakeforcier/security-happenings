import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { mockIncidents } from "@/lib/incidents"
import { AlertCircle, CheckCircle2, Clock, Plus, ShieldAlert } from "lucide-react"

export default function IncidentsPage() {
    const activeIncidents = mockIncidents.filter(i => i.status !== 'Closed');
    const criticalCount = activeIncidents.filter(i => i.severity === 'Critical').length;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100">Case Management</h1>
                    <p className="text-sm text-slate-400">Manage investigations, evidence, and response playbooks.</p>
                </div>
                <Button className="bg-cyan-600 hover:bg-cyan-700">
                    <Plus className="mr-2 h-4 w-4" /> New Case
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Active Cases</CardTitle>
                        <ShieldAlert className="h-4 w-4 text-cyan-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-100">{activeIncidents.length}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Critical Priority</CardTitle>
                        <AlertCircle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-100">{criticalCount}</div>
                    </CardContent>
                </Card>
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400">Avg Response Time</CardTitle>
                        <Clock className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-100">45m</div>
                    </CardContent>
                </Card>
            </div>

            <div className="rounded-md border border-slate-800 bg-slate-900/50">
                <div className="p-4">
                    <table className="w-full text-sm text-left">
                        <thead className="text-[10px] text-slate-500 uppercase tracking-wider bg-slate-900 border-b border-slate-800">
                            <tr>
                                <th className="px-3 py-2">Case ID</th>
                                <th className="px-3 py-2">Severity</th>
                                <th className="px-3 py-2">Title</th>
                                <th className="px-3 py-2">Status</th>
                                <th className="px-3 py-2">Assignee</th>
                                <th className="px-3 py-2">Created</th>
                                <th className="px-3 py-2 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {mockIncidents.map(incident => (
                                <tr key={incident.id} className="hover:bg-slate-800/30 transition-colors group">
                                    <td className="px-3 py-2 font-mono text-cyan-400 text-xs">{incident.id}</td>
                                    <td className="px-3 py-2">
                                        <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${incident.severity === 'Critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_8px_rgba(239,68,68,0.1)]' :
                                            incident.severity === 'High' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                                                'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                            }`}>
                                            {incident.severity === 'Critical' && <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>}
                                            {incident.severity}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 font-medium text-slate-200 text-sm truncate max-w-[250px] group-hover:text-cyan-100 transition-colors" title={incident.title}>{incident.title}</td>
                                    <td className="px-3 py-2">
                                        <span className={`flex items-center gap-1.5 text-xs font-medium ${incident.status === 'Open' ? 'text-red-400' :
                                            incident.status === 'Resolved' ? 'text-green-400' : 'text-amber-400'
                                            }`}>
                                            {incident.status === 'Resolved' ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                                            {incident.status}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2 text-slate-400 text-xs">
                                        {incident.assignee === 'Unassigned' ? (
                                            <span className="text-slate-500 italic">Unassigned</span>
                                        ) : (
                                            <span className="flex items-center gap-1.5">
                                                <div className="w-4 h-4 rounded-full bg-slate-700 flex items-center justify-center text-[8px] font-bold text-slate-300">
                                                    {incident.assignee.charAt(0)}
                                                </div>
                                                {incident.assignee}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-3 py-2 text-slate-500 text-xs font-mono">{incident.created_at}</td>
                                    <td className="px-3 py-2 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700">
                                                Assign to Me
                                            </Button>
                                            <Link href={`/incidents/${incident.id}`}>
                                                <Button variant="ghost" size="sm" className="h-7 px-2 text-[10px] bg-cyan-950/50 hover:bg-cyan-900 border border-cyan-900 text-cyan-400">
                                                    View Case
                                                </Button>
                                            </Link>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
