import type { AreaGuide, Cart, HowToGuide, Mapping, Resource } from "./types";

/** Full forms for abbreviations used in explanatory copy. Official product names such as Visa Acceptance for SMB Portal stay exact. */
const terms = [
  ["AFDS", "Advanced Fraud Detection Suite"],
  ["AIM", "Advanced Integration Method"],
  ["APIs", "Application Programming Interfaces"],
  ["API", "Application Programming Interface"],
  ["ARB", "Automated Recurring Billing"],
  ["AVS", "Address Verification Service"],
  ["AI", "artificial intelligence"],
  ["B2C", "Business-to-Consumer"],
  ["CIM", "Customer Information Manager"],
  ["CRM", "Customer Relationship Management"],
  ["CSV", "Comma-Separated Values"],
  ["CVV", "Card Verification Value"],
  ["DPM", "Direct Post Method"],
  ["HTTPS", "Hypertext Transfer Protocol Secure"],
  ["HTTP", "Hypertext Transfer Protocol"],
  ["HTML", "HyperText Markup Language"],
  ["HMAC-SHA256", "Hash-based Message Authentication Code with Secure Hash Algorithm 256"],
  ["GIF", "Graphics Interchange Format"],
  ["IDs", "identifiers"],
  ["ID", "identifier"],
  ["ISVs", "Independent Software Vendors"],
  ["ISV", "Independent Software Vendor"],
  ["ISOs", "Independent Sales Organizations"],
  ["ISO", "Independent Sales Organization"],
  ["IP", "Internet Protocol"],
  ["JPEG", "Joint Photographic Experts Group"],
  ["JWT", "JSON Web Token"],
  ["JSON", "JavaScript Object Notation"],
  ["KYC", "Know Your Customer"],
  ["MCC", "Merchant Category Code"],
  ["MFA", "Multi-Factor Authentication"],
  ["MIDs", "merchant identifiers"],
  ["MID", "merchant identifier"],
  ["MLE", "Message-Level Encryption"],
  ["MOTO", "Mail Order/Telephone Order"],
  ["OAuth", "Open Authorization"],
  ["orgs", "organizations"],
  ["org", "organization"],
  ["MB", "megabytes"],
  ["mTLS", "mutual Transport Layer Security"],
  ["PAN", "Primary Account Number"],
  ["PCI", "Payment Card Industry"],
  ["PICS", "Partner Integration Configuration Service"],
  ["PKCE", "Proof Key for Code Exchange"],
  ["PHP", "PHP: Hypertext Preprocessor"],
  ["PNG", "Portable Network Graphics"],
  ["P12", "Public-Key Cryptography Standards #12"],
  ["p12", "Public-Key Cryptography Standards #12"],
  ["QR", "Quick Response"],
  ["REST", "Representational State Transfer"],
  ["SAQ-A", "Self-Assessment Questionnaire A"],
  ["SDKs", "Software Development Kits"],
  ["SDK", "Software Development Kit"],
  ["SCSS", "Sassy Cascading Style Sheets"],
  ["SFRA", "Storefront Reference Architecture"],
  ["SVG", "Scalable Vector Graphics"],
  ["SIM", "Server Integration Method"],
  ["SOAP", "Simple Object Access Protocol"],
  ["TBD", "to be determined"],
  ["TMS", "Token Management Service"],
  ["TLS", "Transport Layer Security"],
  ["UTC", "Coordinated Universal Time"],
  ["URLs", "Uniform Resource Locators"],
  ["URL", "Uniform Resource Locator"],
  ["USD", "United States dollars"],
  ["XML", "Extensible Markup Language"],
] as const;

/** Name environments consistently in prose, while preserving URLs and code snippets. */
export function normalizeEnvironmentNames(text: string): string {
  return text.split(/(https?:\/\/[^\s]+|`[^`]*`)/g).map((part) =>
    /^(https?:\/\/|`)/.test(part) ? part : part
      .replace(/\bsandbox\b/gi, "Sandbox")
      .replace(/\bproduction\b/gi, "Production")
      .replace(/\btest (accounts?|organizations?|portals?|environments?|credentials|keys|Solutions?|portfolio)\b/gi, "Sandbox $1")
      .replace(/\blive (accounts?|organizations?|portals?|environments?|credentials|keys)\b/gi, "Production $1")
  ).join("");
}

const escaped = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Expands the first use of each abbreviation in one self-contained page or content item.
 * Existing full forms count as the first use, and running the result through again is safe.
 */
export function createAbbreviationExpander() {
  const seen = new Set<string>();
  return (text: string): string => {
    let result = normalizeEnvironmentNames(text);
    for (const [abbreviation, full] of terms) {
      if (seen.has(abbreviation)) continue;
      const expanded = `${full} (${abbreviation})`;
      if (result.includes(expanded)) {
        seen.add(abbreviation);
        continue;
      }
      const pattern = new RegExp(`\\b${escaped(abbreviation)}\\b`);
      if (!pattern.test(result)) continue;
      result = result.replace(pattern, expanded);
      seen.add(abbreviation);
    }
    return result;
  };
}

/** Expand abbreviations within one independent label or paragraph. */
export const expandAbbreviations = (text: string): string => createAbbreviationExpander()(text);

export function expandMappings(rows: Mapping[]): Mapping[] {
  return rows.map((row) => {
    const expand = createAbbreviationExpander();
    return { ...row, authnet: expand(row.authnet), vas: expand(row.vas), notes: expand(row.notes) };
  });
}

export function expandAreaGuides(areaGuides: Record<string, AreaGuide>): Record<string, AreaGuide> {
  return Object.fromEntries(Object.entries(areaGuides).map(([id, guide]) => {
    const expand = createAbbreviationExpander();
    return [id, {
      ...guide,
      title: expand(guide.title),
      summary: expand(guide.summary),
      audience: expand(guide.audience),
      checklist: guide.checklist.map((item) => ({ ...item, label: expand(item.label) })),
      gotchas: guide.gotchas.map(expand),
      ...(guide.code ? { code: guide.code.map((code) => ({ ...code, title: expand(code.title) })) } : {}),
    }];
  }));
}

export function expandResources(items: Resource[]): Resource[] {
  return items.map((item) => {
    const expand = createAbbreviationExpander();
    return { ...item, title: expand(item.title), desc: expand(item.desc) };
  });
}

export function expandCarts(items: Cart[]): Cart[] {
  return items.map((item) => ({ ...item, desc: expandAbbreviations(item.desc) }));
}

export function expandGuides(items: HowToGuide[]): HowToGuide[] {
  return items.map((guide) => {
    const expand = createAbbreviationExpander();
    return {
      ...guide,
      title: expand(guide.title),
      summary: expand(guide.summary),
      ...(guide.risk ? { risk: expand(guide.risk) } : {}),
      prerequisites: guide.prerequisites.map(expand),
      ...(guide.primaryAction ? { primaryAction: { ...guide.primaryAction, label: expand(guide.primaryAction.label) } } : {}),
      ...(guide.secondaryAction ? { secondaryAction: { ...guide.secondaryAction, label: expand(guide.secondaryAction.label) } } : {}),
      steps: guide.steps.map((step) => ({
        ...step,
        title: expand(step.title),
        body: expand(step.body),
        ...(step.authnetNote ? { authnetNote: expand(step.authnetNote) } : {}),
        ...(step.action ? { action: { ...step.action, label: expand(step.action.label) } } : {}),
        // Snippets are code or API payloads and must remain byte-for-byte exact.
      })),
      verify: guide.verify.map(expand),
      ...(guide.sources ? { sources: guide.sources.map((source) => ({ ...source, label: expand(source.label) })) } : {}),
    };
  });
}
