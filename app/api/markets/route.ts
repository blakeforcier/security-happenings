import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";

const execAsync = promisify(exec);
const WATCHLIST_PATH = "/root/.openclaw/state/markets/watchlist.json";
const WIZARD_SCRIPT = "/root/.openclaw/scripts/market-wizard.py";

export async function GET() {
    try {
        // Read watchlist
        const watchlistData = await fs.readFile(WATCHLIST_PATH, "utf-8");
        const tickers = JSON.parse(watchlistData);

        // Fetch analysis for each ticker (limited for performance)
        const results = await Promise.all(
            tickers.slice(0, 5).map(async (ticker: string) => {
                try {
                    const { stdout } = await execAsync(`${WIZARD_SCRIPT} ${ticker}`);
                    return JSON.parse(stdout);
                } catch (err) {
                    return { ticker, error: "Analysis failed" };
                }
            })
        );

        return NextResponse.json({
            timestamp: new Date().toISOString(),
            marketwizard: results,
        });
    } catch (err) {
        return NextResponse.json({ error: "Failed to fetch market data" }, { status: 500 });
    }
}
