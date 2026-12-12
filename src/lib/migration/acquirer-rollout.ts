// Reusable rollout for acquiring partners: each acquirer guide sits in one phase
// with its risk, mitigation and next step. Guide IDs are acquirer-track guides.
export const acquirerRolloutPhases = [
  { id: "discover", number: "01", title: "Inventory the portfolio", goal: "Know every merchant, its products, stored data and owner before you set dates.", nextSteps: ["Export the merchant list with products, volumes and stored-data counts.", "Flag merchants using ARB, CIM, custom code or third-party carts for later waves."] },
  { id: "foundation", number: "02", title: "Set up the partner structure", goal: "Build the portfolio hierarchy, staff access, credential model and pricing before boarding anyone.", nextSteps: ["Create the portfolio hierarchy and partner staff roles in the sandbox first.", "Agree pricing, fees and residual reporting with Visa Acceptance."] },
  { id: "boarding", number: "03", title: "Board merchants", goal: "Create each merchant account by portal or API with the right products enabled.", nextSteps: ["Board two pilot merchants end to end, including product enablement.", "Write the boarding runbook your team will repeat for every wave."] },
  { id: "stored-data", number: "04", title: "Move stored data", goal: "Transfer saved cards and subscriptions securely, merchant by merchant.", nextSteps: ["Request provider-to-provider exports early; lead times set the schedule.", "Reconcile token and subscription counts per merchant before go-live."] },
  { id: "pilot", number: "05", title: "Pilot, support and reporting", goal: "Prove support handoffs and portfolio reporting with a small group of merchants.", nextSteps: ["Run the pilot for at least one full settlement and billing cycle.", "Confirm first-line support scripts and escalation paths work."] },
  { id: "waves", number: "06", title: "Roll out in waves", goal: "Move the rest of the portfolio in planned waves with clear go/no-go checks.", nextSteps: ["Schedule waves from simplest to most complex merchants.", "Keep a rollback path open until each wave's merchants settle cleanly."] },
] as const;

export type AcquirerRolloutPhaseId = (typeof acquirerRolloutPhases)[number]["id"];
export interface AcquirerRolloutMapping { guideId: string; phase: AcquirerRolloutPhaseId; risk: string; mitigation: string; nextStep: string }

export const acquirerRolloutMappings: AcquirerRolloutMapping[] = [
  { guideId: "hierarchy", phase: "foundation", risk: "Merchants land under the wrong portfolio node and staff see accounts they shouldn't.", mitigation: "Design the hierarchy and roles on paper, build them in sandbox, and review access before boarding.", nextStep: "Map every Reseller Interface group and staff login to a portfolio node and role." },
  { guideId: "keys-model", phase: "foundation", risk: "Shared credentials let one merchant's integration act on another's account.", mitigation: "Issue credentials per merchant and keep partner-level keys server-side only.", nextStep: "Decide which merchants self-manage keys and which you manage for them." },
  { guideId: "acq-pricing", phase: "foundation", risk: "Merchants are billed differently than agreed and residuals don't reconcile.", mitigation: "Load pricing in sandbox and compare a sample statement against Authorize.net fees.", nextStep: "List each pricing plan and confirm how it maps to Visa Acceptance billing." },
  { guideId: "boarding", phase: "boarding", risk: "Boarding stalls on missing underwriting data or products left disabled.", mitigation: "Collect all boarding fields up front and check product enablement after each account is created.", nextStep: "Build the boarding field checklist and test it on two pilot merchants." },
  { guideId: "acq-stored-data", phase: "stored-data", risk: "Saved cards or subscriptions are lost, duplicated or charged twice during the move.", mitigation: "Use provider-to-provider transfer, freeze changes during the move and reconcile counts per merchant.", nextStep: "Request the first stored-data export and agree each merchant's freeze window." },
  { guideId: "partner-support", phase: "pilot", risk: "Merchants call with new-portal questions your team can't answer yet.", mitigation: "Train support on the pilot, publish short how-tos and set an escalation path to Visa Acceptance.", nextStep: "Write the top ten support answers from pilot merchant questions." },
  { guideId: "acq-reporting", phase: "pilot", risk: "Portfolio reports and residuals break when data moves to a new source.", mitigation: "Run old and new reports side by side through one full settlement cycle.", nextStep: "List every portfolio report and its Visa Acceptance replacement." },
  { guideId: "waves", phase: "waves", risk: "A large wave fails at once and overwhelms support.", mitigation: "Keep waves small, start with simple merchants and hold go/no-go checks between waves.", nextStep: "Assign every merchant to a wave and publish the calendar." },
];

export const acquirerMappingsForPhase = (phase: AcquirerRolloutPhaseId) => acquirerRolloutMappings.filter((m) => m.phase === phase);
