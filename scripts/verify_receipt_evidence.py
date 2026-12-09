"""Audit the signed receipt chain and its decision/effect declarations offline."""
import argparse
import json
from pathlib import Path

from aps_governance.contracts import sha, strict_loads, validate
from aps_governance.gateway import verify_receipts
from aps_governance.signing import read_public


NULL_RESULT_HASH = sha(None)
NO_SIMULATION = object()
ALLOWED_EFFECTS = json.loads(Path(__file__).with_name('receipt-effects.generated.json').read_text())
EXPORT_RULES = json.loads(Path(__file__).with_name('export-events.generated.json').read_text())


def verify_export_events(receipts, simulation):
    events = simulation['events']
    workers = [r for r in receipts if [r['executed'], r['action'] == 'delegate_mock'] in EXPORT_RULES['emits']]
    if len(workers) != len(events):
        raise ValueError('Signed worker receipt count and exported simulation disagree')
    # A trailing cache hit can confirm the last event's result, but cannot replace it.
    if workers[-1]['result_hash'] != receipts[-1]['result_hash']:
        raise ValueError('Final worker receipt and exported simulation disagree')
    for version, (receipt, event) in enumerate(zip(workers, events), start=1):
        observations = [receipt['actor'] == event['agent'], receipt['action'] == event['tool'],
                        version == event['version'], receipt['task_id'] == receipts[-1]['task_id']]
        if observations not in EXPORT_RULES['matches']:
            raise ValueError(f'Signed event {version} and exported simulation disagree')


def verify_evidence(receipts, public_key, simulation=NO_SIMULATION):
    if not isinstance(receipts, list):
        raise ValueError('Expected a receipt chain array')
    head = verify_receipts(receipts, public_key)
    for receipt in receipts:
        flags = [receipt['decision'], receipt['executed'], receipt['cached'], receipt['result_hash'] != NULL_RESULT_HASH]
        if flags not in ALLOWED_EFFECTS:
            raise ValueError(f"Inconsistent decision, effects or result at receipt {receipt['sequence']}")
    if simulation is not NO_SIMULATION:
        validate('simulation', simulation)
        last_event = simulation['events'][-1]
        if not receipts:
            raise ValueError('No signed receipt for the exported simulation')
        verify_export_events(receipts, simulation)
        last = receipts[-1]
        if (last['decision'] != 'allow' or last['actor'] != last_event['agent']
                or last['action'] != last_event['tool'] or last['result_hash'] != sha(simulation['state'])
                or last_event['version'] != simulation['state']['version']):
            raise ValueError('Final receipt and exported simulation disagree')
    return head


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', type=Path)
    parser.add_argument('--public-key', type=Path, required=True)
    parser.add_argument('--simulation', type=Path, help='Compare the final receipt with the Phase 2 simulation export')
    args = parser.parse_args()
    print(verify_evidence(strict_loads(args.file.read_text()), read_public(args.public_key.read_text().strip()),
                          strict_loads(args.simulation.read_text()) if args.simulation else NO_SIMULATION))
