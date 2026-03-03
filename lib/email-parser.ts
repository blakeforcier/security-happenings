export interface EmailHeader {
    key: string;
    value: string;
}

export interface RoutingHop {
    hop: number;
    from: string;
    by: string;
    with: string;
    time: string;
    delay: string;
}

export interface EmailAnalysisResult {
    metadata: {
        from: string;
        to: string;
        subject: string;
        date: string;
        messageId: string;
        returnPath: string;
    };
    authentication: {
        spf: 'PASS' | 'FAIL' | 'SOFTFAIL' | 'NEUTRAL' | 'UNKNOWN';
        dkim: 'PASS' | 'FAIL' | 'UNKNOWN';
        dmarc: 'PASS' | 'FAIL' | 'UNKNOWN';
    };
    routing: RoutingHop[];
    anomalies: {
        critical: string[];
        warning: string[];
    };
    rawHeaders: EmailHeader[];
}

export function parseEmailHeaders(rawText: string): EmailAnalysisResult {
    const lines = rawText.split(/\r?\n/);
    const headers: EmailHeader[] = [];

    // 1. Unfold headers (headers can wrap to multiple lines if they start with a space/tab)
    let currentKey = "";
    let currentValue = "";

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.match(/^\s+/) && currentKey) {
            // Continuation of previous header
            currentValue += " " + line.trim();
        } else {
            // New header line
            if (currentKey) {
                headers.push({ key: currentKey, value: currentValue.trim() });
            }
            const separatorIdx = line.indexOf(':');
            if (separatorIdx !== -1) {
                currentKey = line.substring(0, separatorIdx).trim().toLowerCase();
                currentValue = line.substring(separatorIdx + 1).trim();
            } else {
                currentKey = "";
                currentValue = "";
            }
        }
    }
    // Push the last one
    if (currentKey) {
        headers.push({ key: currentKey, value: currentValue.trim() });
    }

    const result: EmailAnalysisResult = {
        metadata: {
            from: getHeaderValue(headers, 'from'),
            to: getHeaderValue(headers, 'to'),
            subject: getHeaderValue(headers, 'subject'),
            date: getHeaderValue(headers, 'date'),
            messageId: getHeaderValue(headers, 'message-id'),
            returnPath: getHeaderValue(headers, 'return-path'),
        },
        authentication: {
            spf: 'UNKNOWN',
            dkim: 'UNKNOWN',
            dmarc: 'UNKNOWN'
        },
        routing: [],
        anomalies: {
            critical: [],
            warning: []
        },
        rawHeaders: headers
    };

    // 2. Parse Authentication Results
    const authResults = getHeaderValue(headers, 'authentication-results');
    if (authResults) {
        if (authResults.includes('spf=pass')) result.authentication.spf = 'PASS';
        else if (authResults.includes('spf=fail')) result.authentication.spf = 'FAIL';
        else if (authResults.includes('spf=softfail')) result.authentication.spf = 'SOFTFAIL';
        else if (authResults.includes('spf=neutral')) result.authentication.spf = 'NEUTRAL';

        if (authResults.includes('dkim=pass')) result.authentication.dkim = 'PASS';
        else if (authResults.includes('dkim=fail')) result.authentication.dkim = 'FAIL';

        if (authResults.includes('dmarc=pass')) result.authentication.dmarc = 'PASS';
        else if (authResults.includes('dmarc=fail')) result.authentication.dmarc = 'FAIL';
    }

    // 3. Parse Received Hops
    // Received headers are added top-down by MTA transit. 
    // Top-most is the final hop, bottom-most is the originating hop.
    const receivedHeaders = headers.filter(h => h.key === 'received');
    let hopCount = receivedHeaders.length;

    receivedHeaders.forEach((rec) => {
        const val = rec.value;
        const hop: RoutingHop = {
            hop: hopCount--,
            from: 'Unknown',
            by: 'Unknown',
            with: 'Unknown',
            time: 'Unknown',
            delay: '-'
        };

        // Heuristics for Received parsing (extrmely varied format, capturing basic info)
        const fromMatch = val.match(/from\s+([^;\n]+)(?:\s+by|$)/i);
        const byMatch = val.match(/by\s+([^;\n]+)(?:\s+with|$)/i);
        const withMatch = val.match(/with\s+([^;\n]+)/i);
        const timeMatch = val.match(/;\s*(.*)$/);

        if (fromMatch) hop.from = fromMatch[1].trim();
        if (byMatch) hop.by = byMatch[1].trim();
        if (withMatch) hop.with = withMatch[1].trim();
        if (timeMatch) hop.time = timeMatch[1].trim();

        result.routing.push(hop);
    });

    // 4. Security Heuristics (Flags)
    if (result.authentication.spf === 'FAIL') {
        result.anomalies.critical.push("SPF Check Failed: The sending IP is not authorized by the domain owner.");
    }
    if (result.authentication.dkim === 'FAIL') {
        result.anomalies.critical.push("DKIM Signature Invalid: The email may have been altered in transit or is spoofed.");
    }
    if (result.authentication.dmarc === 'FAIL') {
        result.anomalies.critical.push("DMARC Policy Failed: The email failed domain alignment.");
    }

    // Spoofing check: Return-Path vs From Domain
    const fromDomain = extractDomain(result.metadata.from);
    const returnDomain = extractDomain(result.metadata.returnPath);

    if (fromDomain && returnDomain && fromDomain !== returnDomain) {
        // Exclude common mailing list software which intentionally bounce to different domains
        if (!result.metadata.returnPath.includes('bounces') && !result.metadata.returnPath.includes('lists')) {
            result.anomalies.critical.push(`Domain Mismatch (Spoofing Risk): The 'From' domain (${fromDomain}) does not match the hidden 'Return-Path' domain (${returnDomain}).`);
        }
    }

    if (result.authentication.spf === 'SOFTFAIL') {
        result.anomalies.warning.push("SPF Softfail: Authorized sender not strictly verified. Treat with caution.");
    }

    // Check for suspicious X-Mailers often used by scripts
    const xMailer = getHeaderValue(headers, 'x-mailer') || getHeaderValue(headers, 'user-agent');
    if (xMailer && (xMailer.toLowerCase().includes('php') || xMailer.toLowerCase().includes('python') || xMailer.toLowerCase().includes('ruby'))) {
        result.anomalies.warning.push(`Suspicious Mailer Agent: Email sent via script library (${xMailer}). Ensure this is expected for this sender.`);
    }

    return result;
}

function getHeaderValue(headers: EmailHeader[], key: string): string {
    const header = headers.find(h => h.key === key.toLowerCase());
    return header ? header.value : '';
}

function extractDomain(emailStr: string): string | null {
    if (!emailStr) return null;
    const match = emailStr.match(/@([\w.-]+(?:[a-zA-Z0-9-]\.[a-zA-Z0-9-]+)*)/);
    return match ? match[1].toLowerCase() : null;
}
