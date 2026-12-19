import type { ShellPage } from "../pages/shell.ts";

/** Explicit check registry for page objects. */
export const checkRegistry = {
  heading: (page: ShellPage, expected: { name: string }): Promise<void> =>
    page.heading(expected),
  title: (page: ShellPage, expected: { text: string }): Promise<void> =>
    page.title(expected),
  meta: (
    page: ShellPage,
    expected: { name: string; content: string },
  ): Promise<void> => page.meta(expected),
  canonical: (page: ShellPage, expected: { href: string }): Promise<void> =>
    page.canonical(expected),
  openGraph: (
    page: ShellPage,
    expected: {
      title: string;
      description: string;
      type: string;
      url: string;
    },
  ): Promise<void> => page.openGraph(expected),
  jsonLd: (
    page: ShellPage,
    expected: { context: string; type: string },
  ): Promise<void> => page.jsonLd(expected),
  sitemap: (page: ShellPage, expected: { urls: string[] }): Promise<void> =>
    page.sitemap(expected),
  robots: (page: ShellPage, expected: { sitemap: string }): Promise<void> =>
    page.robots(expected),
  buttonVisible: (
    page: ShellPage,
    expected: { name: string },
  ): Promise<void> => page.buttonVisible(expected),
  linkVisible: (page: ShellPage, expected: { name: string }): Promise<void> =>
    page.linkVisible(expected),
  textVisible: (page: ShellPage, expected: { text: string }): Promise<void> =>
    page.textVisible(expected),
  textAbsent: (page: ShellPage, expected: { text: string }): Promise<void> =>
    page.textAbsent(expected),
  alertContains: (
    page: ShellPage,
    expected: { text: string },
  ): Promise<void> => page.alertContains(expected),
} as const;

/** Check registry key. */
export type CheckName = keyof typeof checkRegistry;
