import { fieldUpdates, requisition, type UpdateId } from '../domain/audience.ts';
import type { ComparisonRun } from '../domain/comparison.ts';

export function ShortShiftHandoff({ run, update, disposition, evidence, owner, deadline }: {
  run: ComparisonRun; update: UpdateId; disposition: string; evidence: string; owner: string; deadline: string;
}) {
  const text = [
    'APS shift handoff · proposal for discussion',
    'Proposed disposition: ' + disposition,
    'Action owner: ' + owner,
    'Deadline: ' + deadline,
    'Evidence supporting the disposition: ' + evidence,
    '',
    'Fictional requisition: ' + requisition,
    'Purchasing update: ' + fieldUpdates[update].title,
    fieldUpdates[update].record,
    '',
    'Modeled comparison ' + run.id + ' · Lane C held the release at ' + run.request.approvalAge +
      ' logical seconds. Finance approval had expired. No order was placed in lane C.',
    'This proposal grants no purchasing authority.',
  ].join('\n');

  return <section aria-label="Shift handoff" className="inline-notes">{text}</section>;
}
