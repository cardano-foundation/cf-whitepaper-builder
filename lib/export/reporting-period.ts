/**
 * XBRL context periods shared by the OTHR, ART and EMT exporters.
 *
 * Convention: duration concepts run from 1 January of the year of the date of
 * notification up to and including the date of notification; instant
 * concepts use the date of notification itself. The duration therefore ends
 * on the instant date, which ESMA's formula linkbase requires: rules that
 * relate an instant fact to a duration fact (for example Table 2
 * E1ConditionalRuleE20 and E20ConditionalRuleE23) use pf:instantDuration with
 * boundary="end" and only match when the instant equals the duration end
 * date. A notification on 1 January gives a one-day duration, which is valid
 * XBRL. Without a valid notification date the export date is used, and the
 * exporter must report that as an issue.
 */

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export function isValidIsoDate(
  value: string | null | undefined
): value is string {
  if (!value) return false
  const match = ISO_DATE.exec(value)
  if (!match) return false
  const [, y, m, d] = match.map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  )
}

export interface ReportingPeriods {
  duration: { startDate: string; endDate: string }
  instant: string
  /** True when the notification date was missing or invalid and `today` was used. */
  usedFallbackDate: boolean
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function getReportingPeriods(
  notificationDate: string | null | undefined,
  today: Date = new Date()
): ReportingPeriods {
  const valid = isValidIsoDate(notificationDate)
  const anchor = valid ? notificationDate : toIsoDate(today)
  const year = anchor.slice(0, 4)
  return {
    duration: { startDate: `${year}-01-01`, endDate: anchor },
    instant: anchor,
    usedFallbackDate: !valid,
  }
}
