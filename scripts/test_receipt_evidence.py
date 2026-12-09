"""Exercise the same signed-evidence entry point used by Phase 2 verification."""
import copy
import itertools
import unittest

from cryptography.exceptions import InvalidSignature
from jsonschema.exceptions import ValidationError
from aps_governance.contracts import sha
from aps_governance.signing import new_key, public_hex, sign

from verify_receipt_evidence import verify_evidence


class SignedReceiptEffects(unittest.TestCase):
    def setUp(self):
        self.key = new_key()
        self.public = self.key.public_key()

    def receipt(self, decision, executed, cached, previous=None, state=None, **identity):
        digest = sha('test evidence')
        return sign(self.key, {
            'schema_version': '2.0', 'sequence': 1 if previous is None else previous['sequence'] + 1,
            'previous_hash': '0' * 64 if previous is None else sha(previous),
            'request_hash': digest, 'actor': 'reviewer', 'task_id': 'case-1',
            'resource': 'record', 'action': 'fixture', 'policy_version': '1.0',
            'policy_digest': digest, 'decision': decision, 'reason': 'fixture',
            'executed': executed, 'cached': cached, 'result_hash': sha(state),
            'issued_at': 1, 'key_id': sha(public_hex(self.public)), **identity,
        })

    def test_all_signed_effect_combinations(self):
        allowed = {
            ('allow', True, False), ('allow', False, True),
            ('deny', False, False), ('deny', False, True),
            ('review_required', False, False), ('review_required', False, True),
        }
        first = self.receipt('allow', True, False, state={'version': 1})
        for flags in itertools.product(('allow', 'deny', 'review_required'), (False, True), (False, True)):
            for has_result in (False, True):
                with self.subTest(flags=flags, has_result=has_result):
                    record = self.receipt(*flags, previous=first, state={'version': 2} if has_result else None)
                    if flags in allowed and has_result == (flags[0] == 'allow'):
                        self.assertEqual(verify_evidence([first, record], self.public), sha(record))
                    else:
                        with self.assertRaisesRegex(ValueError, 'effects or result at receipt 2'):
                            verify_evidence([first, record], self.public)

    def test_final_receipt_matches_exported_simulation(self):
        actors = ['demand', 'inventory', 'supplier', 'finance', 'purchase']
        state = {'version': 5, 'demand': 0, 'stock': 0, 'quantity': 0, 'quote': 0,
                 'supplier': '', 'authorization': '', 'orders': []}
        simulation = {'schema_version': '1.0', 'sandbox': True, 'state': state,
                      'events': [{'agent': actor, 'tool': actor + '_mock', 'version': i + 1}
                                 for i, actor in enumerate(actors)]}
        def chain(changes=None):
            records = []
            for actor in actors:
                for identity in [{'actor': 'coordinator', 'action': 'delegate_mock'},
                                 {'actor': actor, 'action': actor + '_mock'}]:
                    fields = {**identity, 'state': state}
                    fields.update((changes or {}).get(len(records), {}))
                    records.append(self.receipt('allow', True, False, previous=records[-1] if records else None, **fields))
            return records

        records = chain()
        self.assertEqual(verify_evidence(records, self.public, simulation), sha(records[-1]))
        for change in [{'actor': 'unexpected'}, {'action': 'unexpected'}, {'task_id': 'different'},
                       {'action': 'delegate_mock'}]:
            with self.subTest(early_receipt=change), self.assertRaisesRegex(ValueError, 'exported simulation disagree'):
                verify_evidence(chain({1: change}), self.public, simulation)
        for key, value in [('agent', 'inventory'), ('tool', 'unspecified'), ('version', 3)]:
            changed = copy.deepcopy(simulation)
            changed['events'][0][key] = value
            with self.subTest(early_export=key), self.assertRaisesRegex(ValueError, 'exported simulation disagree'):
                verify_evidence(records, self.public, changed)
        with self.assertRaisesRegex(ValueError, 'exported simulation disagree'):
            verify_evidence(chain({9: {'state': {'unrelated': 1}}}), self.public, simulation)
        def append_cached_terminal(rows):
            cached = self.receipt('allow', False, True, previous=rows[-1], state=state,
                                  actor=actors[-1], action=actors[-1] + '_mock')
            return [*rows, cached]

        cached_chain = append_cached_terminal(records)
        self.assertEqual(verify_evidence(cached_chain, self.public, simulation), sha(cached_chain[-1]))
        stale_worker = chain({9: {'state': {'unrelated': 1}}})
        with self.assertRaisesRegex(ValueError, 'exported simulation disagree'):
            verify_evidence(append_cached_terminal(stale_worker), self.public, simulation)

    def test_signature_and_chain_are_still_checked(self):
        first = self.receipt('allow', True, False, state={'version': 1})
        changed = {**first, 'reason': 'changed'}
        with self.assertRaises(InvalidSignature):
            verify_evidence([changed], self.public)
        with self.assertRaisesRegex(ValueError, 'chain mismatch'):
            verify_evidence([first, first], self.public)

    def test_null_export_cannot_skip_required_comparison(self):
        record = self.receipt('allow', True, False, state={'version': 1})
        self.assertEqual(verify_evidence([record], self.public), sha(record))
        with self.assertRaises(ValidationError):
            verify_evidence([record], self.public, None)


if __name__ == '__main__':
    unittest.main()
