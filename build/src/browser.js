import { chromium } from 'playwright';
export class BrowserService {
    static instance;
    browser = null;
    context = null;
    page = null;
    isBrowserStarting = false;
    constructor() { }
    static getInstance() {
        if (!BrowserService.instance) {
            BrowserService.instance = new BrowserService();
        }
        return BrowserService.instance;
    }
    async getPage() {
        if (this.page && !this.page.isClosed()) {
            return this.page;
        }
        if (this.isBrowserStarting) {
            while (this.isBrowserStarting) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            return this.page;
        }
        this.isBrowserStarting = true;
        try {
            if (!this.browser) {
                this.browser = await chromium.launch({ headless: true });
            }
            if (!this.context) {
                this.context = await this.browser.newContext();
            }
            if (!this.page || this.page.isClosed()) {
                this.page = await this.context.newPage();
            }
        }
        finally {
            this.isBrowserStarting = false;
        }
        return this.page;
    }
    async close() {
        if (this.page)
            await this.page.close();
        if (this.context)
            await this.context.close();
        if (this.browser)
            await this.browser.close();
        this.page = null;
        this.context = null;
        this.browser = null;
    }
}
