
export interface SecurityEvent {
    id: string;
    title: string;
    severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    timestamp: string;
    source: string;
    description: string;
}

export const MOCK_SECURITY_EVENTS: SecurityEvent[] = [
    {
        id: 'CVE-2026-10234',
        title: 'Critical RCE in OpenSSL Wrapper',
        severity: 'CRITICAL',
        timestamp: new Date().toISOString(),
        source: 'NVD',
        description: 'A buffer overflow vulnerability allows remote attackers to execute arbitrary code via crafted packets.'
    },
    {
        id: 'BREACH-772',
        title: 'Data Leak at MegaCorp Logistics',
        severity: 'HIGH',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        source: 'DarkWeb Monitor',
        description: 'Over 500k user records detected in dark web forums. Reset recommended.'
    },
    {
        id: 'WARN-001',
        title: 'Suspicious Traffic from IP Block 192.168.x.x',
        severity: 'MEDIUM',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        source: 'Internal Firewall',
        description: 'Unusual outbound traffic patterns detected from legacy subnet.'
    },
    {
        id: 'INFO-99',
        title: 'Weekly Security Patch Applied',
        severity: 'LOW',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        source: 'System Automation',
        description: 'Routine maintenance completed successfully.'
    }
];
