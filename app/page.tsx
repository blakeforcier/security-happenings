import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, AlertOctagon, ShieldCheck, ShieldAlert, AlertTriangle } from "lucide-react"

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-slate-100">Security Operations Dashboard</h1>
        <span className="flex items-center text-sm text-slate-400">
          <span className="mr-2 h-2 w-2 rounded-full bg-cyan-500 animate-pulse"></span>
          System Operational
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-200">Active Threats</CardTitle>
            <Activity className="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">12</div>
            <p className="text-xs text-slate-400">+2 from last hour</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-200">Blocked IPs</CardTitle>
            <ShieldAlert className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">1,248</div>
            <p className="text-xs text-slate-400">+18% from yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-200">System Health</CardTitle>
            <ShieldCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">98.2%</div>
            <p className="text-xs text-slate-400">All services nominal</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-200">Open Incidents</CardTitle>
            <AlertOctagon className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-100">3</div>
            <p className="text-xs text-slate-400">1 Critical via SIEM</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest security events and logs from connected systems.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center">
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none text-slate-200">
                      Suspicious Login Attempt
                    </p>
                    <p className="text-xs text-slate-500">
                      user@example.com - IP: 192.168.1.10{i}
                    </p>
                  </div>
                  <div className="ml-auto font-medium text-slate-400 text-xs">If ago</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Threat Intelligence</CardTitle>
            <CardDescription>
              Latest advisories from sources.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { title: "CrowdStrike Outage", source: "Market Oracle", impact: "CRWD -12%", sentiment: "Bearish" },
                { title: "Log4j Variant", source: "CISA", impact: "Tech Sector", sentiment: "Neutral" },
                { title: "Exchange Server Patch", source: "Microsoft", impact: "MSFT -0.5%", sentiment: "Neutral" }
              ].map((threat, i) => (
                <div key={i} className="flex items-center justify-between rounded-md border border-slate-800 p-3 bg-slate-900/50">
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      <span className="text-sm font-medium text-slate-300">{threat.title}</span>
                    </div>
                    <span className="text-xs text-slate-500 ml-6">{threat.source}</span>
                  </div>
                  <div className={`text-xs px-2 py-1 rounded ${threat.sentiment === 'Bearish' ? 'bg-red-900/30 text-red-400' : 'bg-slate-800 text-slate-400'}`}>
                    {threat.impact}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
