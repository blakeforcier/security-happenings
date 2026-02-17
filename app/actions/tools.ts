"use server"

import { Resolver } from 'dns/promises';
import axios from 'axios';

export interface DnsResult {
    type: string;
    value: string;
}

export async function lookupDns(domain: string): Promise<DnsResult[]> {
    const results: DnsResult[] = [];

    // Sanitize input
    try {
        if (domain.startsWith('http')) {
            const url = new URL(domain);
            domain = url.hostname;
        } else if (domain.includes('/')) {
            domain = domain.split('/')[0];
        }
    } catch (e) { }

    try {
        // Use a localized resolver to avoid affecting the global Node.js process
        const resolver = new Resolver();
        resolver.setServers(['1.1.1.1', '8.8.8.8']);

        // Run all queries in parallel using the isolated resolver
        const queries = [
            { type: 'A', promise: resolver.resolve4(domain) },
            { type: 'AAAA', promise: resolver.resolve6(domain) },
            { type: 'MX', promise: resolver.resolveMx(domain) },
            { type: 'TXT', promise: resolver.resolveTxt(domain) },
            { type: 'NS', promise: resolver.resolveNs(domain) }
        ];

        const outcomes = await Promise.allSettled(queries.map(q => q.promise));

        outcomes.forEach((outcome, index) => {
            const queryType = queries[index].type;
            if (outcome.status === 'fulfilled') {
                const val = outcome.value;
                if (Array.isArray(val)) {
                    val.forEach((item: any) => {
                        let valueStr = '';
                        if (queryType === 'MX') valueStr = `${item.exchange} (Pri: ${item.priority})`;
                        else if (queryType === 'TXT') valueStr = Array.isArray(item) ? item.join('') : item; // TXT can be array of strings
                        else valueStr = item.toString();

                        results.push({ type: queryType, value: valueStr });
                    });
                }
            }
        });

        if (results.length === 0) {
            return [{ type: 'INFO', value: `No records found for ${domain}` }];
        }

        return results;
    } catch (error: any) {
        console.error("DNS Lookup failed:", error);
        return [{ type: 'ERROR', value: `Lookup failed: ${error.message}` }];
    }
}

export interface HeaderResult {
    header: string;
    value: string;
    status: 'good' | 'bad' | 'neutral';
    recommendation?: string;
}

export async function analyzeHeaders(url: string): Promise<HeaderResult[]> {
    try {
        // Ensure protocol
        if (!url.startsWith('http')) {
            url = 'https://' + url;
        }

        const res = await axios.get(url, { validateStatus: () => true, timeout: 5000 });
        const headers = res.headers;
        const results: HeaderResult[] = [];

        // Security Headers to check
        const checks = [
            { key: 'strict-transport-security', name: 'HSTS', expected: true },
            { key: 'content-security-policy', name: 'CSP', expected: true },
            { key: 'x-frame-options', name: 'X-Frame-Options', expected: true },
            { key: 'x-content-type-options', name: 'X-Content-Type-Options', expected: true },
            { key: 'referrer-policy', name: 'Referrer-Policy', expected: true },
            { key: 'permissions-policy', name: 'Permissions-Policy', expected: true },
            { key: 'server', name: 'Server', expected: false }, // Disclosure is bad
            { key: 'x-powered-by', name: 'X-Powered-By', expected: false }, // Disclosure is bad
        ];

        checks.forEach(check => {
            const val = headers[check.key] || headers[check.key.toLowerCase()]; // Axios lowercases headers usually

            if (check.expected) {
                // We want this header
                if (val) {
                    results.push({ header: check.name, value: String(val), status: 'good' });
                } else {
                    results.push({ header: check.name, value: 'Missing', status: 'bad', recommendation: `Add ${check.name} to protect against attacks.` });
                }
            } else {
                // We generally DON'T want this header (info disclosure)
                if (val) {
                    results.push({ header: check.name, value: String(val), status: 'neutral', recommendation: `Consider removing ${check.name} to hide server details.` }); // Warning mostly
                }
            }
        });

        return results;

    } catch (error: any) {
        return [{ header: 'Error', value: error.message || 'Failed to fetch URL', status: 'bad' }];
    }
}

export interface MalwareResult {
    query_status: string;
    sha256_hash?: string;
    file_name?: string;
    file_type?: string;
    signature?: string;
    first_seen?: string;
    tags?: string[];
    delivery_method?: string;
}

export async function lookupMalware(hash: string): Promise<MalwareResult | null> {
    try {
        const formData = new FormData();
        formData.append('query', 'get_info');
        formData.append('hash', hash);

        const res = await axios.post('https://mb-api.abuse.ch/api/v1/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });

        if (res.data.query_status === 'ok') {
            const data = res.data.data[0]; // API returns an array
            return {
                query_status: 'ok',
                sha256_hash: data.sha256_hash,
                file_name: data.file_name,
                file_type: data.file_type,
                signature: data.signature,
                first_seen: data.first_seen,
                tags: data.tags,
                delivery_method: data.delivery_method
            };
        } else {
            return { query_status: res.data.query_status };
        }
    } catch (error) {
        console.error("MalwareBazaar Lookup Error:", error);
        return null;
    }
}
