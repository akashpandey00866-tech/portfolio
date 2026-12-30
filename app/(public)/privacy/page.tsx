import {ProfessionalPage} from "@/components/professional-page";
import { Choices } from "@/components/analytics";
export const metadata = {
  title: "Privacy settings",
  alternates: { canonical: "/privacy" },
};
export default function Privacy() {
  return (
    <ProfessionalPage section="privacy"><section className="chapter privacy">
      <h1>Privacy settings</h1>
      <p>
        Analytics are optional and off until you agree. You can browse every
        project without them. Global Privacy Control overrides consent.
      </p>
      <Choices />
      <h2>What each choice means</h2>
      <p>
        Session only uses a random tab ID to group page views, project actions
        and estimated active time. A new visit starts after 30 minutes of
        inactivity. Allow returning visits also saves a random visitor ID for up
        to 30 days. Your choice is remembered for 30 days.
      </p>
      <p>
        When measurement is enabled, reports include broad referral, browser and
        screen categories, performance timings and country if supplied by the
        host. We count demo launches only. We do not record screens, form text,
        raw IP addresses or precise locations in analytics.
      </p>
      <p>
        Withdraw to stop future measurement and clear local analytics IDs.
        Previous events are excluded from reports after at most 30 days and
        removed during cleanup. Motion and display preferences work
        independently.
      </p>
      <h2>Contact requests</h2>
      <p>
        Your contact details and message go to the private project inbox.
        Analytics only count successful submissions, without the form fields or
        an inquiry ID.
      </p>
    </section></ProfessionalPage>
  );
}
