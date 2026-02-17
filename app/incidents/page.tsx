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
                        <thead className="text-xs text-slate-400 uppercase bg-slate-900/50 border-b border-slate-800">
                            <tr>
                                <th className="px-4 py-3">ID</th>
                                <th className="px-4 py-3">Severity</th>
                                <th className="px-4 py-3">Title</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Assignee</th>
                                <th className="px-4 py-3">Created</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {mockIncidents.map(incident => (
                                <tr key={incident.id} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                                    <td className="px-4 py-3 font-mono text-cyan-400">{incident.id}</td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${incident.severity === 'Critical' ? 'bg-red-900/50 text-red-400 border border-red-900' :
                                                incident.severity === 'High' ? 'bg-orange-900/50 text-orange-400 border border-orange-900' :
                                                    'bg-blue-900/50 text-blue-400 border border-blue-900'
                                            }`}>
                                            {incident.severity}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-medium text-slate-200">{incident.title}</td>
                                    <td className="px-4 py-3">
                                        <span className={`flex items-center gap-1.5 ${incident.status === 'Open' ? 'text-red-400' :
                                                incident.status === 'Resolved' ? 'text-green-400' : 'text-yellow-400'
                                            }`}>
                                            {incident.status === 'Resolved' ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                                            {incident.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">{incident.assignee}</td>
                                    <td className="px-4 py-3 text-slate-500">{incident.created_at}</td>
                                    <td className="px-4 py-3 text-right">
                                        <Link href={`/incidents/${incident.id}`}>
                                            <Button variant="ghost" size="sm" className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950">
                                                View Case
                                            </Button>
                                        </Link>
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
