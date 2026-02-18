export interface ThreatItem {
    id: string;
    title: string;
    link: string;
    publishedDate: string;
    summary: string;
    source: 'CISA_ADVISORY' | 'CISA_KEV' | 'BLEEPING_COMPUTER' | 'HACKER_NEWS' | 'MANUAL';
    severity?: string;
    tags?: string[];
    marketImpact?: {
        affectedTickers: string[];
        priceChange?: number;
        sentiment?: "Bearish" | "Neutral" | "Bullish";
    };
}

export interface CisaKevItem {
    cveID: string;
    vendorProject: string;
    product: string;
    vulnerabilityName: string;
    dateAdded: string;
    shortDescription: string;
    requiredAction: string;
    dueDate: string;
    notes: string;
}
