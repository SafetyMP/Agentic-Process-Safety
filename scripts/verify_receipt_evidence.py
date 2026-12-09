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
