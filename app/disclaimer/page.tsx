import type { Metadata } from 'next'

import { LegalPageLayout } from '@/components/shared/legal-page-layout'
import { TERMS_VERSION } from '@/lib/consent'
import { EXTERNAL_LINKS } from '@/lib/links'

export const metadata: Metadata = {
  title: 'Specific Terms & Disclaimers',
  description:
    'The Specific Terms & Disclaimers for the MiCA White Paper Generator: permitted use, beta templates, language, what the tool stores and sends, and limits of liability.',
}

// DS content links: accent text (blue in Light, Photon in Dark), always
// underlined so colour is not the only cue; thicker underline on hover.
const linkClass =
  'text-accent-text cursor-pointer rounded-sm underline decoration-1 underline-offset-[0.2em] hover:decoration-2'

const sectionClass = 'mb-12 scroll-mt-8'
const headingClass = 'text-h4 text-foreground mb-4 text-balance'
const subheadingClass =
  'text-body text-foreground mt-8 mb-2 font-semibold [h2+&]:mt-0'

function ExternalLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClass}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

export default function DisclaimerPage() {
  return (
    <LegalPageLayout
      title="Specific Terms & Disclaimers"
      lastUpdated={TERMS_VERSION}
    >
      <section className={sectionClass}>
        <h2 className={headingClass}>Acceptance of Terms</h2>
        <p>
          By accessing and using the MiCA White Paper Generator (the
          &ldquo;Tool&rdquo;), you agree to be bound by the general{' '}
          <ExternalLink href={EXTERNAL_LINKS.termsAndConditions}>
            Terms &amp; Conditions
          </ExternalLink>{' '}
          and these following Specific Terms &amp; Disclaimers (together, the
          &ldquo;Terms&rdquo;). In the event of any conflict between the general
          Terms &amp; Conditions and these Specific Terms &amp; Disclaimers, the
          provisions of the Specific Terms &amp; Disclaimers shall prevail, as
          applicable. Please read these Terms carefully. If you do not agree
          with any part of these Terms, you must not use this Tool.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Description of Tool</h2>
        <p className="mb-4">
          The MiCA White Paper Generator is a web application that runs in your
          browser. It helps you prepare crypto-asset white papers under the
          Markets in Crypto-Assets Regulation (EU) 2023/1114
          (&ldquo;MiCA&rdquo;) using the templates in{' '}
          <ExternalLink href={EXTERNAL_LINKS.itsWhitePaperTemplates}>
            Commission Implementing Regulation (EU) 2024/2984
          </ExternalLink>
          , and exports them as XHTML documents with inline XBRL tagged against
          the{' '}
          <ExternalLink href={EXTERNAL_LINKS.esmaTaxonomy}>
            MiCA taxonomy
          </ExternalLink>{' '}
          published by the European Securities and Markets Authority (ESMA),
          version 2025-03-31.
        </p>
        <p className="mb-4">
          The Tool offers templates for crypto-assets other than
          asset-referenced tokens or e-money tokens (&ldquo;OTHR&rdquo;, ESMA
          Table 2), and, in beta, for asset-referenced tokens
          (&ldquo;ART&rdquo;, Table 3) and e-money tokens (&ldquo;EMT&rdquo;,
          Table 4).
        </p>
        <p className="mb-4">
          The checks the Tool runs are limited to the information in the form:
          whether required fields are filled in and whether certain entries,
          such as legal entity identifiers, dates, e-mail addresses and numbers,
          have the expected format. Passing these checks, or reaching 100%
          completion, does not mean that a white paper is complete, accurate or
          compliant.
        </p>
        <p>Access to the Tool is provided by the Cardano Foundation.</p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Beta Templates (ART and EMT)</h2>
        <p className="mb-4">
          The templates for asset-referenced tokens and e-money tokens are in
          beta. They are still being completed and checked, and may contain
          errors or omissions in their fields, statements or XBRL tagging.
        </p>
        <p>
          If you use a beta template, validate every export against ESMA&apos;s
          MiCA taxonomy and confirm the requirements with your national
          competent authority before you file or publish the white paper.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Language of White Papers</h2>
        <p className="mb-4">
          The Tool produces English-language white papers only. Its headings,
          field labels and mandatory statements are in English, and the exported
          document declares its language as English.
        </p>
        <p>
          MiCA requires a white paper to be drawn up in an official language of
          the home Member State or in a language customary in the sphere of
          international finance, and, where the crypto-asset is also offered in
          another Member State, also in an official language of that host Member
          State or in a language customary in the sphere of international
          finance (for example Article 6(9) MiCA for OTHR). It is your
          responsibility to check that an English version meets the language
          requirements that apply to you, and to prepare any other language
          version separately.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Permitted Use</h2>
        <p className="mb-4">
          You may use this Tool to generate and edit white paper documents for
          legitimate regulatory compliance purposes. You agree not to use this
          Tool to create fraudulent, misleading, or deceptive documents.
        </p>
        <p>
          You are solely responsible for the accuracy and legality of all
          content entered into and generated by this Tool.
        </p>
      </section>

      <section id="privacy" className={sectionClass}>
        <h2 className={headingClass}>Privacy and Data</h2>

        <h3 className={subheadingClass}>Your white paper content</h3>
        <p className="mb-4">
          Everything you enter into the form is held in your browser&apos;s
          memory and processed there, including the field checks, the import of
          JSON drafts and the generation of the XHTML export. While you work,
          the draft is also saved automatically to the session storage of the
          browser tab you are using, so that it survives a page reload. Your
          browser normally discards session storage when the tab is closed, but
          it may restore it if you reopen the tab or restore a previous session.
          On a shared computer, clear this site&apos;s data in your browser
          settings when you have finished.
        </p>
        <p className="mb-4">
          Apart from this, your draft is saved to your device only when you save
          it as a JSON file or export it. The content of your white paper is not
          sent to the Cardano Foundation or to anyone else. You are solely
          responsible for securing, backing up and managing your draft files and
          exports.
        </p>

        <h3 className={subheadingClass}>Information stored in your browser</h3>
        <p className="mb-4">
          The Tool uses your browser&apos;s local storage to remember that you
          accepted these Terms (with the date and the version of the Terms you
          accepted), your colour theme preference, and whether you have
          dismissed certain one-time notices (with the time you dismissed them).
          This information stays until you clear it. You can clear all locally
          stored data at any time through your browser settings.
        </p>
        <p className="mb-4">
          The Tool itself sets no cookies and uses no analytics, tracking or
          telemetry services. Fonts are served from the same host as the Tool;
          no requests are made to external font services.
        </p>

        <h3 className={subheadingClass}>Feedback form</h3>
        <p className="mb-4">
          The feedback form in the editor is optional and does not ask for your
          name or e-mail address. If you use it, the type of feedback and your
          message are sent to this site&apos;s server, which files them as an
          issue in the Tool&apos;s GitHub repository. Issues in that repository
          may be publicly visible, so anyone may be able to read what you write.
          The repository is hosted by GitHub, Inc., which is based in the United
          States, so your submission may be processed there (see the{' '}
          <ExternalLink href={EXTERNAL_LINKS.githubPrivacy}>
            GitHub General Privacy Statement
          </ExternalLink>
          ).
        </p>
        <p className="mb-4">
          To limit abuse, the server counts submissions per IP address over a
          15-minute window. For this it keeps your IP address only in its
          working memory; the IP address is not written to any storage and is
          not included in the issue.
        </p>
        <p className="mb-4">
          Feedback issues have no fixed retention period: they stay in the
          repository until the maintainers delete them. To ask for your
          submission to be deleted, contact the Cardano Foundation as described
          in the Privacy Policy linked below.
        </p>
        <p className="mb-4">
          Do not include confidential white paper content or personal data,
          yours or other people&apos;s, in your feedback.
        </p>

        <h3 className={subheadingClass}>Hosting</h3>
        <p className="mb-4">
          The Tool is hosted by Vercel Inc. Like any web host, Vercel processes
          your IP address, browser information and details of each request (for
          example the page requested and the time) to deliver the site, protect
          it against abuse and keep server logs. Vercel Inc. is based in the
          United States, and this data, including what you send through the
          feedback form, may be processed there (see the{' '}
          <ExternalLink href={EXTERNAL_LINKS.vercelPrivacy}>
            Vercel Privacy Notice
          </ExternalLink>
          ).
        </p>

        <h3 className={subheadingClass}>Cardano Foundation Privacy Policy</h3>
        <p>
          This section describes the data handling specific to the Tool. The
          processing of personal data in connection with the remainder of the
          Cardano Foundation website(s) is governed by the relevant{' '}
          <ExternalLink href={EXTERNAL_LINKS.privacyPolicy}>
            Privacy Policy
          </ExternalLink>
          , which also explains how to contact the Cardano Foundation about data
          protection and how to exercise your rights.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Intellectual Property</h2>
        <p className="mb-4">
          The white paper documents and other outputs generated using this Tool
          belong to you. Subject to any applicable third-party rights, you may
          use, modify, reproduce, distribute, and commercialize such outputs
          without restriction.
        </p>
        <p>
          The Tool itself, including its source code, documentation, and
          associated materials, is made available under an{' '}
          <ExternalLink href={EXTERNAL_LINKS.license}>
            open-source license
          </ExternalLink>{' '}
          via{' '}
          <ExternalLink href={EXTERNAL_LINKS.repository}>GitHub</ExternalLink>.
          Your use, reproduction, modification, and distribution of the Tool are
          governed by the terms of that license. Nothing in these Terms limits
          or modifies the rights granted under the applicable open-source
          license.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>No Legal Advice</h2>
        <p className="mb-4">
          The Tool is provided for informational and formatting purposes only.
          Nothing in this application or its output constitutes legal,
          financial, tax, or regulatory advice.
        </p>
        <p>
          You should consult with qualified legal and financial professionals
          before issuing, distributing, or submitting any crypto-asset white
          paper to a national competent authority.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>No Warranty</h2>
        <p className="mb-4">
          This Tool is provided &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo; without any warranties or representations of any
          kind, whether express or implied. No warranty is made that the Tool
          will be uninterrupted, error-free, or that any generated output will
          be accurate, complete, compliant with applicable laws or regulatory
          requirements, or suitable for any particular purpose.
        </p>
        <p className="mb-4">
          You remain solely responsible for reviewing, validating, adapting and
          approving any generated content before relying on or using it,
          including for any regulatory filing or submission.
        </p>
        <p>
          Before you file a white paper, validate the exported file with an XBRL
          validator against ESMA&apos;s MiCA taxonomy, and check your national
          competent authority&apos;s submission channel and file packaging
          requirements.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Limitation of Liability</h2>
        <p>
          To the fullest extent permitted by applicable law, any liability
          arising out of or in connection with the use of, or inability to use,
          the Tool or any generated output is excluded. This includes, without
          limitation, liability for any direct, indirect, incidental,
          consequential, special, exemplary or punitive damages, loss of
          profits, revenue, business opportunities, data or goodwill, business
          interruption, or regulatory fines, penalties or other sanctions.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Indemnification</h2>
        <p>
          You agree to indemnify and hold harmless the Cardano Foundation, its
          affiliates, directors, officers, employees and representatives from
          and against any claims, liabilities, damages, losses and expenses
          (including reasonable legal fees) arising out of or relating to your
          use of the Tool, your generated outputs, your violation of these
          Terms, or your violation of any applicable law or third-party rights.
        </p>
      </section>

      <section className="scroll-mt-8">
        <h2 className={headingClass}>Changes to Terms</h2>
        <p>
          These Terms may be updated from time to time. The date at the top of
          this page shows when they last changed. When they change materially,
          the Tool asks you to accept the revised Terms again before you can
          continue to use the editor. Continued use of the Tool after changes
          have been posted constitutes acceptance of the revised Terms. It is
          your responsibility to review these Terms periodically.
        </p>
      </section>
    </LegalPageLayout>
  )
}
