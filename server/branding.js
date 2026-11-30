/** Display-only rebrand. Persisted catalog, order, session and payment identities stay unchanged. */
export const brandName = value => typeof value === 'string' ? value.replace(/\bbineu\b/gi, 'sugarAT') : value;

/** Keep the configured verified mailbox; only the sender's display label changes. */
export function brandedSender(value) {
  const source = typeof value === 'string' ? value.trim() : '';
  const mailbox = source.match(/<([^<>]+)>$/)?.[1].trim() || source;
  return `sugarAT <${mailbox}>`;
}
