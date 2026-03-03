"use server"

import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';
import { ThreatItem, CisaKevItem } from '@/lib/intel';

export async function getIntelData(): Promise<ThreatItem[]> {
    try {
        const config = {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        };

        const [cisaAdvisories, cisaKev, bleepingComputer, hackerNews] = await Promise.allSettled([
            axios.get('https://www.cisa.gov/cybersecurity-advisories/all.xml', config),
            axios.get('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json', config),
            axios.get('https://www.bleepingcomputer.com/feed/', config),
            axios.get('https://feeds.feedburner.com/TheHackersNews', config)
        ]);

        let items: ThreatItem[] = [];
        const parser = new XMLParser();

        // 1. CISA Advisories
        if (cisaAdvisories.status === 'fulfilled') {
            try {
                const jObj = parser.parse(cisaAdvisories.value.data);
                const rssItems = jObj.rss?.channel?.item || [];
                const cisaItems = Array.isArray(rssItems)
                    ? rssItems.slice(0, 30).map((item: any) => ({
                        id: item.guid || item.link,
                        title: item.title,
                        link: item.link,
                        publishedDate: new Date(item.pubDate).toLocaleDateString(),
                        summary: item.description,
                        source: 'CISA_ADVISORY' as const,
                        tags: ['Advisory', 'Gov']
                    }))
                    : [];
                items = [...items, ...cisaItems];
            } catch (e) {
                console.error("Error parsing CISA Advisories", e);
            }
        }

        // 2. CISA KEV
        if (cisaKev.status === 'fulfilled') {
            try {
                const kevs = cisaKev.value.data.vulnerabilities.slice(0, 30).map((vuln: CisaKevItem) => ({
                    id: vuln.cveID,
                    title: `${vuln.cveID}: ${vuln.vulnerabilityName}`,
                    link: `https://nvd.nist.gov/vuln/detail/${vuln.cveID}`,
                    publishedDate: vuln.dateAdded,
                    summary: vuln.shortDescription,
                    source: 'CISA_KEV' as const,
                    severity: 'Critical',
                    tags: ['Exploited', vuln.vendorProject]
                }));
                items = [...items, ...kevs];
            } catch (e) {
                console.error("Error parsing CISA KEV", e);
            }
        }

        // 3. Bleeping Computer
        if (bleepingComputer.status === 'fulfilled') {
            try {
                const jObj = parser.parse(bleepingComputer.value.data);
                const rssItems = jObj.rss?.channel?.item || [];
                const bcItems = Array.isArray(rssItems)
                    ? rssItems.slice(0, 20).map((item: any) => ({
                        id: item.guid || item.link,
                        title: item.title,
                        link: item.link,
                        publishedDate: new Date(item.pubDate).toLocaleDateString(),
                        summary: item.description, // BC often puts full HTML here, might need stripping
                        source: 'BLEEPING_COMPUTER' as const,
                        tags: ['News', 'BleepingComputer']
                    }))
                    : [];
                items = [...items, ...bcItems];
            } catch (e) {
                console.error("Error parsing BleepingComputer", e);
            }
        }

        // 4. Hacker News
        if (hackerNews.status === 'fulfilled') {
            try {
                // FeedBurner sometimes returns different XML structures, usually quite standard RSS
                const jObj = parser.parse(hackerNews.value.data);
                const rssItems = jObj.rss?.channel?.item || [];
                const hnItems = Array.isArray(rssItems)
                    ? rssItems.slice(0, 20).map((item: any) => ({
                        id: item.guid || item.link,
                        title: item.title,
                        link: item.link || item.feedburner?.origLink,
                        publishedDate: new Date(item.pubDate).toLocaleDateString(),
                        summary: item.description,
                        source: 'HACKER_NEWS' as const,
                        tags: ['News', 'TheHackerNews']
                    }))
                    : [];
                items = [...items, ...hnItems];
            } catch (e) {
                console.error("Error parsing Hacker News", e);
            }
        }

        // Sort all by date desc
        return items.sort((a, b) =>
            new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime()
        );

    } catch (error) {
        console.error("Server Action Intel Fetch Error:", error);
        return [];
    }
}

export interface UrlHausItem {
    id: string;
    date_added: string;
    url: string;
    url_status: string;
    last_online: string | null;
    threat: string;
    tags: string[] | null;
    urlhaus_link: string;
    reporter: string;
}

// Helper to parse CSV line respecting quotes
function parseCsvLine(line: string): string[] {
    const result = [];
    let startValueIndex = 0;
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') {
            inQuotes = !inQuotes;
        } else if (line[i] === ',' && !inQuotes) {
            let val = line.substring(startValueIndex, i).trim();
            if (val.startsWith('"') && val.endsWith('"')) {
                val = val.substring(1, val.length - 1);
            }
            result.push(val);
            startValueIndex = i + 1;
        }
    }
    // Push the last value
    let val = line.substring(startValueIndex).trim();
    if (val.startsWith('"') && val.endsWith('"')) {
        val = val.substring(1, val.length - 1);
    }
    result.push(val);

    return result;
}

export async function getUrlHausData(): Promise<UrlHausItem[]> {
    try {
        // Fetch the public CSV export instead of the authenticated API
        // This is a ~4MB file, but we only need the top 50 lines.
        // Ideally we would stream it, but for simplicity we fetch and slice.
        const response = await axios.get('https://urlhaus.abuse.ch/downloads/csv_recent/');

        if (!response.data) return [];

        const lines = response.data.split('\n');
        const items: UrlHausItem[] = [];

        // Skip comments (#) and empty lines
        // CSV Format: id,dateadded,url,url_status,last_online,threat,tags,urlhaus_link,reporter

        for (const line of lines) {
            if (line.startsWith('#') || !line.trim()) continue;

            const cols = parseCsvLine(line);
            if (cols.length < 8) continue; // Ensure enough columns

            items.push({
                id: cols[0],
                date_added: cols[1],
                url: cols[2],
                url_status: cols[3],
                last_online: cols[4],
                threat: cols[5],
                tags: cols[6] ? cols[6].split(',') : [],
                urlhaus_link: cols[7],
                reporter: cols[8]
            });

            if (items.length >= 1000) break;
        }

        return items;

    } catch (error) {
        console.error("Error fetching URLhaus data", error);
        return [];
    }
}
