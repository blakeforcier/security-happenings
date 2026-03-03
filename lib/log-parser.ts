export interface ParsedLogEntry {
    id: string;
    raw: string;
    timestamp?: string;
    ip?: string;
    method?: string;
    url?: string;
    status?: number;
    userAgent?: string;
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    flags: string[];
}

export interface ParseResult {
    entries: ParsedLogEntry[];
    totalLines: number;
    parsedLines: number;
    anomalies: {
        critical: number;
        warning: number;
    };
}

// Regex matching common Common Log Format or combined
const NGINX_APACHE_REGEX = /^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+)\s?(\S+)?\s?(\S+)?" (\d{3}) \d+ "([^"]*)" "([^"]*)"/;
const FALLBACK_IP_REGEX = /(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})/;

const SQLI_PATTERNS = [/union\s+select/i, /drop\s+table/i, /' OR '1'='1/i, /%27%20OR%20%271%27%3D%271/i, /information_schema/i];
const XSS_PATTERNS = [/<script>/i, /javascript:/i, /%3Cscript%3E/i, /onerror=/i];
const PATH_TRAVERSAL_PATTERNS = [/\.\.\//, /%2e%2e%2f/i, /etc\/passwd/, /cmd\.exe/];
const ANOMALOUS_USER_AGENTS = [/sqlmap/i, /nmap/i, /curl/i, /python-requests/i, /gobuster/i, /dirb/i];

export function parseLogFile(content: string): ParseResult {
    const lines = content.split('\n').filter(line => line.trim().length > 0);
    const entries: ParsedLogEntry[] = [];
    let criticalCount = 0;
    let warningCount = 0;

    for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        const entry: ParsedLogEntry = {
            id: `log-${i}`,
            raw,
            severity: 'INFO',
            flags: []
        };

        const match = raw.match(NGINX_APACHE_REGEX);
        if (match) {
            entry.ip = match[1];
            entry.timestamp = match[2];
            entry.method = match[3];
            entry.url = match[4];
            entry.status = parseInt(match[6], 10);
            entry.userAgent = match[8];
        } else {
            // Fallback parsing if not strict standard
            const ipMatch = raw.match(FALLBACK_IP_REGEX);
            if (ipMatch) entry.ip = ipMatch[1];
        }

        // Heuristics Engine
        if (entry.url || raw) {
            const targetString = entry.url || raw;

            if (SQLI_PATTERNS.some(p => p.test(targetString))) {
                entry.flags.push('SQL Injection');
                entry.severity = 'CRITICAL';
            }
            if (XSS_PATTERNS.some(p => p.test(targetString))) {
                entry.flags.push('XSS Attempt');
                entry.severity = 'CRITICAL';
            }
            if (PATH_TRAVERSAL_PATTERNS.some(p => p.test(targetString))) {
                entry.flags.push('Path Traversal');
                entry.severity = 'CRITICAL';
            }
        }

        if (entry.userAgent) {
            if (ANOMALOUS_USER_AGENTS.some(p => p.test(entry.userAgent!))) {
                entry.flags.push('Anomalous User-Agent');
                entry.severity = entry.severity === 'CRITICAL' ? 'CRITICAL' : 'WARNING';
            }
        }

        if (entry.status === 401 || entry.status === 403) {
            entry.flags.push('Auth Failure');
            if (entry.severity === 'INFO') entry.severity = 'WARNING';
        }

        if (entry.severity === 'CRITICAL') criticalCount++;
        if (entry.severity === 'WARNING') warningCount++;

        entries.push(entry);
    }

    return {
        entries,
        totalLines: lines.length,
        parsedLines: entries.length,
        anomalies: {
            critical: criticalCount,
            warning: warningCount
        }
    };
}
