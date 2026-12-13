import probe from './admissionProbe.json';
import { evaluateDispatch, type Attempt } from './dispatchBoundary.ts';

const revision = 'b70a57c4459a45217ea7d48c29748726cf2f5435';
export const probeUrl = 'https://github.com/SafetyMP/Agentic-Process-Safety/blob/' + revision + '/research/probe_admission.py';

// Only the offsets come from the probe. Do not infer a subject, a prior
// supplier effect or a provider timestamp from the gateway record.
function compare(label: string, name: string) {
  const recorded = probe.find(record => record.case === name)!;
  const expiresAt = 60;
  const subject = 'unchanged-example';
  const input: Attempt = {
    approvedSubject: subject, admissionSubject: subject, dispatchSubject: subject,
    priorEffect: 'none-confirmed', approvedAt: 0, expiresAt,
    admittedAt: expiresAt + recorded.admission_minus_expiry_s,
    dispatchAt: expiresAt + recorded.effect_boundary_minus_expiry_s,
  };
  return {
    label,
    gateway: { source: probeUrl, revision, recorded },
    proposal: {
      method: 'dispatch-recheck', input, decision: evaluateDispatch(input, 'dispatch-recheck'),
      assumptions: 'Synthetic 60-second approval. Only offsets from expiry are shared. Fixed terms, no prior order. No execution.',
    },
  };
}

export const orderTiming = [
  compare('Wait 2 sec', 'expires during policy evaluation'),
  compare('No wait', 'eligible before boundary'),
  compare('At expiry', 'expired at admission'),
];
