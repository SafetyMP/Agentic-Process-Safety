"""Inspect the bundled procurement example in memory, without administrative actions."""
import argparse
import json

from aps.core import analyze
from aps_governance.cli import simulate_cases
from aps_governance.contracts import ROOT
from aps_governance.policy import PolicyEngine
from aps_governance.traceability import propose


def screen(gaps_only=False):
    def load(name):
        return json.loads((ROOT / 'examples' / name).read_text())

    report = analyze(load('procurement.json'), load('scenarios.json'))
    hazards = {h['id']: h for h in report['hazards']}
    trace = propose(report)
    rows = []
    for requirement in trace['requirements']:
        hazard = hazards[requirement['hazard_id']]
        controls = [control for control in requirement['controls']
                    if not gaps_only or control['status'] == 'gap']
        if controls:
            rows.append({
                'hazard': hazard['id'], 'node': hazard['node'], 'deviation': hazard['deviation'],
                'review': hazard['review_state'], 'requirement': requirement['text'],
                'state': requirement['state'], 'controls': controls,
            })
    return {
        'scope': 'Unreviewed example. Only linked proposals are shown. No approval granted.',
        'hazards': len(hazards), 'proposals': len(trace['requirements']),
        'filter': 'gaps' if gaps_only else 'all', 'rows': rows,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('operation', choices=['screen', 'gaps', 'policy'])
    operation = parser.parse_args().operation
    if operation == 'policy':
        bundle = ROOT / 'policies/v1'
        result = simulate_cases(PolicyEngine(bundle), json.loads((bundle / 'cases.json').read_text()))
        print(json.dumps(result, indent=2))
        return 0 if result['passed'] else 1
    print(json.dumps(screen(operation == 'gaps'), indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
