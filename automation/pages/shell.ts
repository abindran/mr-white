import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

/**
 * Page object for the Mr. White shell screen.
 */
export class ShellPage {
  private readonly page: Page;

  public constructor(page: Page) {
    this.page = page;
  }

  /**
   * Opens a path on the served export.
   * @param data - Step data with `path`.
   * @returns void
   */
  public async open(data: { path: string }): Promise<void> {
    await this.page.goto(data.path);
  }

  /**
   * Asserts a heading with the expected accessible name.
   * @param expected - Expected heading name.
   * @returns void
   */
  public async heading(expected: { name: string }): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: expected.name }),
    ).toBeVisible();
  }

  /**
   * Asserts the document title.
   * @param expected - Expected title text.
   * @returns void
   */
  public async title(expected: { text: string }): Promise<void> {
    await expect(this.page).toHaveTitle(expected.text);
  }

  /**
   * Asserts a meta tag content value.
   * @param expected - Meta name and content.
   * @returns void
   */
  public async meta(expected: {
    name: string;
    content: string;
  }): Promise<void> {
    const content = await this.page
      .locator(`meta[name="${expected.name}"]`)
      .first()
      .getAttribute("content");
    expect(content).toBe(expected.content);
  }

  /**
   * Asserts the canonical link href.
   * @param expected - Expected href.
   * @returns void
   */
  public async canonical(expected: { href: string }): Promise<void> {
    const href = await this.page
      .locator('link[rel="canonical"]')
      .first()
      .getAttribute("href");
    expect(href).toBe(expected.href);
  }

  /**
   * Asserts Open Graph tags.
   * @param expected - Expected Open Graph values.
   * @returns void
   */
  public async openGraph(expected: {
    title: string;
    description: string;
    type: string;
    url: string;
  }): Promise<void> {
    const read = async (property: string): Promise<string | null> =>
      this.page
        .locator(`meta[property="${property}"]`)
        .first()
        .getAttribute("content");
    expect(await read("og:title")).toBe(expected.title);
    expect(await read("og:description")).toBe(expected.description);
    expect(await read("og:type")).toBe(expected.type);
    expect(await read("og:url")).toBe(expected.url);
  }

  /**
   * Asserts JSON-LD `@context` and `@type`.
   * @param expected - Expected context and type.
   * @returns void
   */
  public async jsonLd(expected: {
    context: string;
    type: string;
  }): Promise<void> {
    const raw = await this.page
      .locator('script[type="application/ld+json"]')
      .first()
      .textContent();
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw ?? "") as {
      "@context"?: string;
      "@type"?: string;
    };
    expect(parsed["@context"]).toBe(expected.context);
    expect(parsed["@type"]).toBe(expected.type);
  }

  /**
   * Asserts sitemap URLs.
   * @param expected - Expected URL list.
   * @returns void
   */
  public async sitemap(expected: { urls: string[] }): Promise<void> {
    const response = await this.page.goto("/sitemap.xml");
    expect(response).not.toBeNull();
    const body = (await response?.text()) ?? "";
    expect(body.includes("lastmod")).toBe(false);
    expect(body.includes("changefreq")).toBe(false);
    expect(body.includes("priority")).toBe(false);
    for (const url of expected.urls) {
      expect(body).toContain(`<loc>${url}</loc>`);
    }
  }

  /**
   * Asserts robots.txt allows crawling and names the sitemap.
   * @param expected - Expected sitemap URL.
   * @returns void
   */
  public async robots(expected: { sitemap: string }): Promise<void> {
    const response = await this.page.goto("/robots.txt");
    expect(response).not.toBeNull();
    const body = (await response?.text()) ?? "";
    expect(body).toContain("User-agent: *");
    expect(body).toContain("Allow: /");
    expect(body).toContain(`Sitemap: ${expected.sitemap}`);
    expect(body.includes("Disallow")).toBe(false);
  }
}
