import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

/**
 * Page object for the Mr. White shell screen.
 */
export class ShellPage {
  protected readonly page: Page;

  public constructor(page: Page) {
    this.page = page;
  }

  public async open(data: { path: string }): Promise<void> {
    await this.page.goto(data.path);
  }

  public async heading(expected: { name: string }): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: expected.name }),
    ).toBeVisible();
  }

  public async title(expected: { text: string }): Promise<void> {
    await expect(this.page).toHaveTitle(expected.text);
  }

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

  public async canonical(expected: { href: string }): Promise<void> {
    const href = await this.page
      .locator('link[rel="canonical"]')
      .first()
      .getAttribute("href");
    expect(href).toBe(expected.href);
  }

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

  public async robots(expected: { sitemap: string }): Promise<void> {
    const response = await this.page.goto("/robots.txt");
    expect(response).not.toBeNull();
    const body = (await response?.text()) ?? "";
    expect(body).toContain("User-agent: *");
    expect(body).toContain("Allow: /");
    expect(body).toContain(`Sitemap: ${expected.sitemap}`);
    expect(body.includes("Disallow")).toBe(false);
  }

  public async buttonVisible(expected: { name: string }): Promise<void> {
    await expect(
      this.page.getByRole("button", { name: expected.name }),
    ).toBeVisible();
  }

  public async linkVisible(expected: { name: string }): Promise<void> {
    await expect(
      this.page.getByRole("link", { name: expected.name }),
    ).toBeVisible();
  }

  public async textVisible(expected: { text: string }): Promise<void> {
    await expect(this.page.getByText(expected.text).first()).toBeVisible();
  }

  public async textAbsent(expected: { text: string }): Promise<void> {
    await expect(
      this.page.getByText(expected.text, { exact: true }),
    ).toHaveCount(0);
  }

  public async alertContains(expected: { text: string }): Promise<void> {
    await expect(this.page.getByRole("alert")).toContainText(expected.text);
  }

  public async assertRouteSeo(data: {
    path: string;
    title: string;
    description: string;
    canonical: string;
    ogType: string;
    jsonLdType: string;
  }): Promise<void> {
    await this.open({ path: data.path });
    await this.title({ text: data.title });
    await this.meta({ name: "description", content: data.description });
    await this.canonical({ href: data.canonical });
    await this.openGraph({
      title: data.title,
      description: data.description,
      type: data.ogType,
      url: data.canonical,
    });
    await this.jsonLd({
      context: "https://schema.org",
      type: data.jsonLdType,
    });
  }
}
