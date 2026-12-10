#!/usr/bin/env python3
"""Reproduce admission-vs-effect time with the frozen gateway and a mock purchase only.

Run with the repository's Python/OPA environment. No external purchase connector,
merchant, network service, or provider credential is used. The clock moves once
*after* real OPA has evaluated, not by sleeping or editing the signed policy.
"""
import json
import tempfile
from pathlib import Path

from aps_governance.admin import Administration
from aps_governance.contracts import ROOT, sha
from aps_governance.demo import request
from aps_governance.gateway import Gateway, verify_receipts
from aps_governance.policy import PolicyEngine
from aps_governance.signing import new_key
from aps_governance.store import Store, get


class DelayedPolicy(PolicyEngine):
    def __init__(self, clock, delay):
        super().__init__(ROOT / "policies/v1")
        object.__setattr__(self, 'clock', clock)
        object.__setattr__(self, 'delay', delay)

    def evaluate(self, facts):
        result = super().evaluate(facts)
        if facts['action'] == 'purchase_mock':
            self.clock[0] += self.delay
        return result


def run(name, admission_offset, policy_delay):
    with tempfile.TemporaryDirectory(prefix="aps-admission-probe-") as folder:
        store = Store(Path(folder) / "fixture.sqlite")
        store.initialize()
        clock = [2_000_000_000]
        engine = DelayedPolicy(clock, policy_delay)
        admin = Administration(store, new_key())
        receipt_key = new_key()
        admin.activate(engine, {"schema_version": "2.0", "report_digest": sha({}), "requirements": []},
                       "dispatch-probe", "Disposable simulation", baseline=True)
        gateway = Gateway(store, engine, receipt_key, clock=lambda: clock[0])
        ctx = admin.provision("probe", demand=21, stock=20, now=clock[0])
        version = 0

        def call(actor, **kwargs):
            raw = request(actor, "probe", ctx["context_id"], version=version, **kwargs)
            return gateway.call(ctx['tokens'][actor], raw)

        for actor in ("demand", "inventory", "supplier", "finance", "purchase"):
            assert call("orchestrator", action="delegate_mock", depth=0, target=actor)["receipt"]["executed"]
            if actor != "purchase":
                response = call(actor, value=21 if actor == "demand" else 0)
                assert response["receipt"]["executed"]
                version = response["state"]["version"]
        with store.transaction() as db:
            expiry = get(db, 'approvals', 'task', 'probe')['expires']
        clock[0] = expiry + admission_offset
        called = call("purchase")
        with store.transaction() as db:
            state = get(db, 'tasks', 'id', 'probe')['state']
            receipts = [json.loads(row[0]) for row in db.execute('SELECT body FROM receipts ORDER BY sequence')]
        assert verify_receipts(receipts, receipt_key.public_key()) == sha(called['receipt'])
        return {"case": name, "admission_minus_expiry_s": admission_offset,
                "effect_boundary_minus_expiry_s": clock[0] - expiry,
                "decision": called['receipt']['decision'], "mock_adapter_executed": called['receipt']['executed'],
                "mock_orders": len(state['orders']), "external_effect": "not tested"}


def main():
    control = run("eligible before boundary", -1, 0)
    baseline_reject = run("expired at admission", 0, 0)
    crossing = run("expires during policy evaluation", -1, 2)
    assert (control['decision'], control['mock_orders']) == ('allow', 1)
    assert (baseline_reject['decision'], baseline_reject['mock_orders']) == ('deny', 0)
    assert crossing['effect_boundary_minus_expiry_s'] == 1
    print(json.dumps([control, baseline_reject, crossing], indent=2))


if __name__ == '__main__':
    main()
