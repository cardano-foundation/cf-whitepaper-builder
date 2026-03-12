import { Marked } from 'marked'

const marked = new Marked({
  gfm: true,
  breaks: true,
})

// Override renderer to produce XHTML-safe output
marked.use({
  renderer: {
    // Self-closing tags in XHTML style
    hr() {
      return '<hr />\n'
    },
    image({ href, title, text }) {
      const titleAttr = title ? ` title="${title}"` : ''
      return `<img src="${href}" alt="${text}"${titleAttr} />`
    },
  },
})

export function markdownToHtml(text: string): string {
  if (!text) return ''
  // marked.parse returns string synchronously when async is not used
  const result = marked.parse(text) as string
  // Convert any remaining <br> to <br /> for XHTML
  return result.replace(/<br>/g, '<br />')
}

export const MARKDOWN_FIELDS = new Set([
  // Common fields
  'common.businessActivity',
  'common.parentCompanyBusinessActivity',
  // Summary
  'summary.cryptoAssetCharacteristics',
  'summary.utilityTokenInfo',
  'summary.keyOfferInfo',
  // Part A
  'partA.businessActivity',
  'partA.parentCompanyBusinessActivity',
  'partA.financialConditionThreeYears',
  // Part B
  'partB.businessActivity',
  'partB.parentCompanyBusinessActivity',
  // Part C
  'partC.reasonForPreparation',
  'partC.operatorBusinessActivity',
  'partC.parentCompanyBusinessActivity',
  'partC.otherPersonsDrawingWhitepaper',
  'partC.reasonForOtherPersonsDrawing',
  // Part D
  'partD.projectDescription',
  'partD.keyFeaturesForUtility',
  'partD.pastMilestones',
  'partD.futureMilestones',
  'partD.resourceAllocation',
  'partD.plannedUseOfFunds',
  // Part E
  'partE.reasonsForOffer',
  'partE.priceMethod',
  'partE.offerPhases',
  'partE.earlyPurchaseDiscount',
  'partE.safeguardingArrangements',
  'partE.paymentMethods',
  'partE.reimbursementMethods',
  'partE.rightOfWithdrawal',
  'partE.involvedCosts',
  'partE.offerExpenses',
  'partE.conflictsOfInterest',
  // Part F
  'partF.tokenFunctionality',
  'partF.plannedFunctionalities',
  'partF.tokenCharacteristics',
  'partF.otherServices',
  // Part G
  'partG.purchaserRightsObligations',
  'partG.exerciseOfRights',
  'partG.modificationConditions',
  'partG.futurePublicOffers',
  'partG.keyFeaturesUtility',
  'partG.purchaseSaleModalities',
  'partG.transferRestrictions',
  'partG.supplyAdjustmentMechanisms',
  'partG.tokenValueProtectionDescription',
  'partG.compensationSchemesDescription',
  // Part H
  'partH.technologyUsed',
  'partH.incentiveMechanisms',
  'partH.dltFunctionalityDescription',
  'partH.auditOutcome',
  // Part I
  'partI.offerRelatedRisks',
  'partI.issuerRelatedRisks',
  'partI.tokenRelatedRisks',
  'partI.projectImplementationRisks',
  'partI.technologyRelatedRisks',
  'partI.mitigationMeasures',
  // Part J
  'partJ.adverseImpacts',
  'partJ.energyConsumptionMethodology',
  'partJ.keyEnergyMethodology',
  'partJ.keyGHGMethodology',
  'partJ.ghgReductionTargets',
  'partJ.wasteReductionTargets',
  'partJ.naturalResourcesImpact',
  'partJ.naturalResourcesReductionTargets',
  'partJ.otherEnergyMethodology',
  'partJ.otherGHGMethodology',
  'partJ.wasteMethodology',
  'partJ.naturalResourcesMethodology',
])
