import { LegalPageLayout } from '@/components/shared/legal-page-layout'

export const metadata = {
  title: 'Privacy Policy - MiCA Whitepaper Generator',
}

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout title="Privacy Policy">
      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Overview
        </h3>
        <p>
          The MiCA Whitepaper Generator is a fully client-side application. This
          privacy policy explains how your data is handled when using this tool.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Data Collection
        </h3>
        <p className="mb-3">
          This tool does not collect, transmit, or store any personal data on
          external servers. All information you enter into the form fields
          remains entirely within your web browser.
        </p>
        <p>
          No analytics, tracking, or telemetry services are used. No cookies are
          set for tracking purposes. The only browser storage used is session
          storage for draft persistence and local storage for user preferences
          such as theme selection and consent records.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Data Storage
        </h3>
        <p className="mb-3">
          Draft data is stored in your browser&apos;s session storage and is
          automatically cleared when you close the browser tab. You may also
          export your draft as a JSON file, which is saved to your local device.
        </p>
        <p>
          Consent records and theme preferences are stored in your
          browser&apos;s local storage and persist across sessions until you
          clear your browser data.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Data Processing
        </h3>
        <p>
          All data processing, including form validation and XHTML+XBRL document
          generation, occurs entirely within your browser. No data is sent to
          any server for processing. The generated white paper document is
          created locally and downloaded directly to your device.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Third-Party Services
        </h3>
        <p>
          This application does not integrate with any third-party services that
          process user data. Web fonts may be loaded from external CDNs, which
          is subject to those providers&apos; privacy policies.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Your Rights
        </h3>
        <p>
          Since no personal data is collected or stored externally, there is no
          personal data to access, rectify, or delete on our end. You have full
          control over all data in your browser and can clear it at any time
          through your browser settings.
        </p>
      </section>

      <section>
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Changes to This Policy
        </h3>
        <p>
          This privacy policy may be updated from time to time. Any changes will
          be reflected on this page. Continued use of the tool after changes
          constitutes acceptance of the updated policy.
        </p>
      </section>
    </LegalPageLayout>
  )
}
