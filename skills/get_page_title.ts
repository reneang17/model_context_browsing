import { BrowserService } from '../src/browser.js';

export const name = "get_page_title";
export const description = "Gets the title of the page";
export const inputSchema = {
    type: "object",
    properties: {"url":{"type":"string"}},
    required: ["url"]
};

export async function execute(args: any): Promise<any> {
    const browserService = BrowserService.getInstance();
    const page = await browserService.getPage();
    
    // User-provided code execution wrapper
    
             await page.goto(args.url);
             return await page.title();
          
}
