import { LegalPageLayout } from '@/components/shared/legal-page-layout'

export const metadata = {
  title: 'Disclaimer - MiCA Whitepaper Generator',
}

export default function DisclaimerPage() {
  return (
    <LegalPageLayout title="Disclaimer">
      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Regulatory Compliance
        </h3>
        <p className="mb-3">
          This tool generates white papers in the format required by the Markets
          in Crypto-Assets Regulation (MiCA). Using this tool does not guarantee
          regulatory compliance. You are solely responsible for ensuring that all
          information entered into the tool is accurate, complete, and up to
          date.
        </p>
        <p>
          The generated document follows the XHTML+XBRL format as specified by
          ESMA. However, regulatory requirements may change over time, and it is
          your responsibility to verify that the output meets the latest
          applicable standards at the time of submission.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          No Legal Advice
        </h3>
        <p className="mb-3">
          This tool is provided for informational and formatting purposes only.
          Nothing in this application or its output constitutes legal, financial,
          tax, or regulatory advice.
        </p>
        <p>
          You should consult with qualified legal and financial professionals
          before issuing, distributing, or submitting any crypto-asset white
          paper to a national competent authority. The creators of this tool
          accept no liability for decisions made based on or in connection with
          the use of this tool.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Data Responsibility
        </h3>
        <p className="mb-3">
          All data entered into this tool remains in your browser. No data is
          transmitted to or stored on any external servers. Draft files are
          stored in your browser&apos;s session storage and can be exported as
          JSON files.
        </p>
        <p>
          You are solely responsible for securing, backing up, and managing your
          draft files. Loss of data due to browser actions, cache clearing, or
          failure to export your work is not the responsibility of the tool
          creators.
        </p>
      </section>

      <section className="mb-8">
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Risk Warning
        </h3>
        <p className="mb-3">
          Crypto-assets are subject to high market volatility. They may lose
          their entire value, may not always be transferable, and may not be
          liquid. Crypto-assets are not covered by deposit guarantee schemes or
          investor compensation schemes under EU law.
        </p>
        <p>
          Any white paper generated using this tool describes a crypto-asset
          whose risks should be fully understood by both the issuer and
          prospective holders. Ensure that all risk disclosures in your white
          paper are comprehensive, accurate, and compliant with the applicable
          provisions of Regulation (EU) 2023/1114.
        </p>
      </section>

      <section>
        <h3 className="text-foreground mb-3 text-lg font-semibold">
          Limitation of Liability
        </h3>
        <p>
          To the fullest extent permitted by law, the creators and contributors
          of this tool disclaim all liability for any direct, indirect,
          incidental, consequential, or special damages arising from the use of
          or inability to use this tool, including but not limited to errors in
          generated documents, regulatory non-compliance, or financial losses.
        </p>
      </section>
    </LegalPageLayout>
  )
}
