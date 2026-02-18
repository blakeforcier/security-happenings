export type IncidentSeverity = "Critical" | "High" | "Medium" | "Low";
export type IncidentStatus = "Open" | "In Progress" | "Resolved" | "Closed";

export interface PlaybookStep {
    id: string;
    label: string;
    completed: boolean;
}

export interface Playbook {
    name: string;
    steps: PlaybookStep[];
}

export interface Evidence {
    id: string;
    type: "IP" | "Hash" | "Domain" | "URL" | "Email";
    value: string;
    notes?: string;
}

export interface Incident {
    id: string;
    title: string;
    description: string;
    severity: IncidentSeverity;
    status: IncidentStatus;
    assignee: string;
    created_at: string;
    playbook?: Playbook;
    evidence: Evidence[];
    notes: { author: string; date: string; text: string }[];
    whiteHatAnalysis?: {
        vulnType?: string;
        cvssScore?: number;
        exploitable?: boolean;
        remediation?: string;
    };
}

// Mock Playbooks
export const PLAYBOOKS: Record<string, Playbook> = {
    "Phishing": {
        name: "Phishing Response",
        steps: [
            { id: "p1", label: "Analyze email headers for SPF/DKIM/DMARC failures", completed: false },
            { id: "p2", label: "Extract and scan attachments/URLs", completed: false },
            { id: "p3", label: "Check sender reputation", completed: false },
            { id: "p4", label: "Search logs for other recipients", completed: false },
            { id: "p5", label: "Block sender domain/IP on gateway", completed: false },
            { id: "p6", label: "Purge email from user inboxes", completed: false },
        ]
    },
    "Malware": {
        name: "Malware Infection",
        steps: [
            { id: "m1", label: "Isolate infected host from network", completed: false },
            { id: "m2", label: "Identify malware process/persistence", completed: false },
            { id: "m3", label: "Collect sample for analysis", completed: false },
            { id: "m4", label: "Hash file and check reputation (VT/MalwareBazaar)", completed: false },
            { id: "m5", label: "Scan network for lateral movement", completed: false },
            { id: "m6", label: "Reimage machine", completed: false },
        ]
    },
    "Generic": {
        name: "General Investigation",
        steps: [
            { id: "g1", label: "Identify scope of incident", completed: false },
            { id: "g2", label: "Collect initial evidence", completed: false },
            { id: "g3", label: "contain threat", completed: false },
            { id: "g4", label: "Eradicate root cause", completed: false },
        ]
    }
};

// Mock Data
export const mockIncidents: Incident[] = [
    {
        id: "INC-2024-001",
        title: "Suspicious PowerShell Activity on HR-PC-04",
        description: "EDR detected encoded powershell command execution attempting to reach external IP.",
        severity: "High",
        status: "In Progress",
        assignee: "Blake",
        created_at: "2024-10-24 09:15",
        playbook: { ...PLAYBOOKS["Malware"] },
        evidence: [
            { id: "e1", type: "IP", value: "45.33.22.11", notes: "C2 Server" },
            { id: "e2", type: "Hash", value: "a1b2c3d4e5f6...", notes: "Payload hash" }
        ],
        notes: [
            { author: "System", date: "2024-10-24 09:15", text: "Incident created from EDR alert." },
            { author: "Blake", date: "2024-10-24 09:30", text: "Host isolated. Analyzing payload." }
        ]
    },
    {
        id: "INC-2024-002",
        title: "Phishing Report: 'Urgent Invoice'",
        description: "User reported suspicious email with PDF attachment.",
        severity: "Medium",
        status: "Open",
        assignee: "Unassigned",
        created_at: "2024-10-24 10:45",
        playbook: { ...PLAYBOOKS["Phishing"] },
        evidence: [],
        notes: []
    },
    {
        id: "INC-2024-003",
        title: "Failed Login Spike - VPN",
        description: "Multiple failed login attempts from single IP against VPN concentrator.",
        severity: "Low",
        status: "Resolved",
        assignee: "Auto-Bot",
        created_at: "2024-10-23 23:00",
        playbook: { ...PLAYBOOKS["Generic"] },
        evidence: [{ id: "e3", type: "IP", value: "192.168.1.1", notes: "Internal Test IP" }],
        notes: [{ author: "Auto-Bot", date: "2024-10-23 23:05", text: "IP blocked for 24h." }]
    }
];
