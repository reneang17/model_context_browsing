import { BrowserService } from '../src/browser.js';

export const name = "summarize_article";

export const description = "Navigates to a URL, extracts the article text cleanly, and returns it.";

export const inputSchema = {
    type: "object",
    properties: {
        url: { type: "string", description: "The complete URL of the article to summarize" }
    },
    required: ["url"]
};

export async function execute(args: { url: string }): Promise<string> {
    const browserService = BrowserService.getInstance();
    const page = await browserService.getPage();
    
    await page.goto(args.url, { waitUntil: 'load', timeout: 30000 });
    
    // Extract text from paragraphs and headings
    const articleText = await page.evaluate(() => {
        const elements = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, p'));
        return elements.map(el => el.textContent?.trim() || '').filter(t => t.length > 0).join('\n\n');
    });
    
    return articleText || "No readable content found.";
}
