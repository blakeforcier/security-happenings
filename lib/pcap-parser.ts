export interface PcapEntry {
    id: string;
    timestamp: string;
    sourceIp: string;
    sourcePort: number | string;
    destIp: string;
    destPort: number | string;
    protocol: string;
    length?: number;
    info?: string;
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    flags: string[];
}

export interface PcapResult {
    entries: PcapEntry[];
    totalPackets: number;
    parsedPackets: number;
    anomalies: {
        critical: number;
        warning: number;
    };
    uniqueIps: Set<string>;
    uniquePorts: Set<string | number>;
}

const SUSPICIOUS_PORTS = [
    4444, // Metasploit Default
    3389, // RDP Exposed
    23,   // Telnet Cleartext
    22,   // SSH Bruteforce risk if high volume
    445,  // SMB (WannaCry, etc)
    139   // NetBIOS
];

const CLEAR_TEXT_PROTOCOLS = ['HTTP', 'FTP', 'TELNET', 'SMTP'];

export function parsePcapJson(content: string): PcapResult {
    let rawData: unknown;
    try {
        rawData = JSON.parse(content);
    } catch (_e) {
        throw new Error("Invalid JSON format. Please ensure you are uploading a JSON transcript (e.g. from TShark).");
    }

    // Handle TShark JSON format array
    const packets: any[] = Array.isArray(rawData) ? rawData : ((rawData as Record<string, any>).packets || [rawData]);

    const entries: PcapEntry[] = [];
    let criticalCount = 0;
    let warningCount = 0;
    const uniqueIps = new Set<string>();
    const uniquePorts = new Set<string | number>();

    for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];

        // Very basic extraction trying to support TShark's nested structure
        const source = pk._source?.layers?.ip?.['ip.src'] || pk.source || 'Unknown';
        const dest = pk._source?.layers?.ip?.['ip.dst'] || pk.destination || 'Unknown';
        const srcPort = pk._source?.layers?.tcp?.['tcp.srcport'] || pk._source?.layers?.udp?.['udp.srcport'] || pk.src_port || 'N/A';
        const dstPort = pk._source?.layers?.tcp?.['tcp.dstport'] || pk._source?.layers?.udp?.['udp.dstport'] || pk.dst_port || 'N/A';
        const proto = pk._source?.layers?.frame?.['frame.protocols'] || pk.protocol || 'Unknown';
        const timestamp = pk._source?.layers?.frame?.['frame.time'] || pk.timestamp || new Date().toISOString();

        uniqueIps.add(source);
        if (dest !== 'Unknown') uniqueIps.add(dest);

        if (srcPort !== 'N/A') uniquePorts.add(srcPort);
        if (dstPort !== 'N/A') uniquePorts.add(dstPort);

        const entry: PcapEntry = {
            id: `pkt-${i}`,
            timestamp: typeof timestamp === 'string' ? timestamp.substring(0, 24) : String(timestamp),
            sourceIp: source,
            sourcePort: parseInt(srcPort) || srcPort,
            destIp: dest,
            destPort: parseInt(dstPort) || dstPort,
            protocol: String(proto).split(':')[0].toUpperCase(), // Simplify protocol string
            severity: 'INFO',
            flags: []
        };

        // Network Heuristics Engine
        const dPortNum = parseInt(String(entry.destPort));
        const sPortNum = parseInt(String(entry.sourcePort));

        if (SUSPICIOUS_PORTS.includes(dPortNum) || SUSPICIOUS_PORTS.includes(sPortNum)) {
            entry.flags.push(`Suspicious Port (${dPortNum || sPortNum})`);
            entry.severity = 'CRITICAL';
        }

        if (CLEAR_TEXT_PROTOCOLS.some(p => entry.protocol.includes(p))) {
            entry.flags.push('Cleartext Protocol');
            entry.severity = entry.severity === 'CRITICAL' ? 'CRITICAL' : 'WARNING';
        }

        // Extremely basic "Beaconing" check (many packets, same size, same dest) in a real engine this needs state
        // For now, we'll flag repetitive identical flows if we had more context. 

        if (entry.severity === 'CRITICAL') criticalCount++;
        if (entry.severity === 'WARNING') warningCount++;

        entries.push(entry);
    }

    return {
        entries,
        totalPackets: packets.length,
        parsedPackets: entries.length,
        anomalies: {
            critical: criticalCount,
            warning: warningCount
        },
        uniqueIps,
        uniquePorts
    };
}
