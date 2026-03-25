import { chromium, Browser, BrowserContext, Page } from 'playwright';

export class BrowserService {
  private static instance: BrowserService;
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private isBrowserStarting = false;

  private constructor() {}

  public static getInstance(): BrowserService {
    if (!BrowserService.instance) {
      BrowserService.instance = new BrowserService();
    }
    return BrowserService.instance;
  }

  public async getPage(): Promise<Page> {
    if (this.page && !this.page.isClosed()) {
      return this.page;
    }

    if (this.isBrowserStarting) {
      while (this.isBrowserStarting) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      return this.page!;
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
    } finally {
        this.isBrowserStarting = false;
    }
    return this.page;
  }

  public async close(): Promise<void> {
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
    this.page = null;
    this.context = null;
    this.browser = null;
  }
}
