// Build-time entry: renders the public pages to HTML so search engines and
// link previews see real content instead of an empty <div id="root">.
// Used only by scripts/prerender.mjs; never shipped to the browser.
import type { ComponentType } from 'react';
import { renderToString } from 'react-dom/server';
import { Router } from 'wouter';
import { SiteLayout } from '@/components/site-layout';
import LandingPage from '@/pages/landing';
import PrivacyPage from '@/pages/privacy';
import DeleteAccountPage from '@/pages/delete-account';

const pages: Record<string, ComponentType> = {
  '/': LandingPage,
  '/privacy': () => <SiteLayout><PrivacyPage /></SiteLayout>,
  '/delete-account': () => <SiteLayout><DeleteAccountPage /></SiteLayout>,
};

export function render(path: string): string {
  const Page = pages[path];
  if (!Page) throw new Error(`No prerender page for ${path}`);
  return renderToString(
    <Router ssrPath={path}>
      <Page />
    </Router>,
  );
}
