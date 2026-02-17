"use server"

import axios from 'axios';
import { XMLParser } from 'fast-xml-parser';
import { ThreatItem, CisaKevItem } from '@/lib/intel';

export async function getIntelData(): Promise<ThreatItem[]> {
    try {
        const [cisaAdvisories, cisaKev, bleepingComputer, hackerNews] = await Promise.allSettled([
            axios.get('https://www.cisa.gov/cybersecurity-advisories/all.xml'),
            axios.get('https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'),
            axios.get('https://www.bleepingcomputer.com/feed/'),
            axios.get('https://feeds.feedburner.com/TheHack')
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
