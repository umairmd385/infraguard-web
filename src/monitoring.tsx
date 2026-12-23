import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';

/**
 * Page views and Core Web Vitals, cookieless and first-party (/_vercel/*).
 * Only Vercel serves those scripts, so other builds render nothing.
 * Both also have to be switched on in the Vercel project.
 */
export function Monitoring() {
  return __ON_VERCEL__ ? (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  ) : null;
}
