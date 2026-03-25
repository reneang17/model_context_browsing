import { BrowserService } from '../src/browser.js';

export const name = "fill_standard_form";

export const description = "Takes a URL and a JSON payload, then maps the JSON keys to fill out form inputs automatically.";

export const inputSchema = {
    type: "object",
    properties: {
        url: { type: "string", description: "The complete URL containing the form" },
        payload: { 
            type: "object", 
            description: "A JSON object where keys correspond to form input names, IDs, or labels, and values are the text to fill."
        }
    },
    required: ["url", "payload"]
};

export async function execute(args: { url: string, payload: Record<string, string> }): Promise<string> {
    const browserService = BrowserService.getInstance();
    const page = await browserService.getPage();
    
    await page.goto(args.url, { waitUntil: 'load', timeout: 30000 });
    
    const results: string[] = [];
    
    for (const [key, value] of Object.entries(args.payload)) {
        try {
            // Attempt to locate by name attribute, then by id, then by placeholder
            const inputLocators = [
                `input[name="${key}"]`,
                `input[id="${key}"]`,
                `textarea[name="${key}"]`,
                `textarea[id="${key}"]`,
                `[placeholder="${key}"]`
            ];
            
            const locator = page.locator(inputLocators.join(', ')).first();
            
            if (await locator.count() > 0) {
                const type = await locator.getAttribute('type');
                if ((type === 'checkbox' || type === 'radio') && (value === 'true' || value === 'on' || value === '1')) {
                    await locator.check();
                } else if (type === 'checkbox' || type === 'radio') {
                    await locator.uncheck();
                } else {
                    await locator.fill(value.toString());
                }
                results.push(`Filled '${key}' with '${value}' directly`);
            } else {
                // Try finding by label text associated with input
                const labelLoc = page.locator(`label:has-text("${key}")`).first();
                if (await labelLoc.count() > 0) {
                   const forAttr = await labelLoc.getAttribute('for');
                   if (forAttr) {
                       const inputLoc = page.locator(`#${forAttr}`);
                       if (await inputLoc.count() > 0) {
                           await inputLoc.fill(value.toString());
                           results.push(`Filled '${key}' via label 'for' attribute`);
                           continue;
                       }
                   }
                }
                results.push(`Could not find field for '${key}'`);
            }
        } catch (e: any) {
             results.push(`Error filling '${key}': ${e.message}`);
        }
    }
    
    return results.join('\n');
}
