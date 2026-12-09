"""Exercise the same signed-evidence entry point used by Phase 2 verification."""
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

    def receipt(self, decision, executed, cached, previous=None, state=None):
        digest = sha('test evidence')
        return sign(self.key, {
            'schema_version': '2.0', 'sequence': 1 if previous is None else previous['sequence'] + 1,
            'previous_hash': '0' * 64 if previous is None else sha(previous),
            'request_hash': digest, 'actor': 'reviewer', 'task_id': 'case-1',
            'resource': 'record', 'action': 'fixture', 'policy_version': '1.0',
            'policy_digest': digest, 'decision': decision, 'reason': 'fixture',
            'executed': executed, 'cached': cached, 'result_hash': sha(state),
            'issued_at': 1, 'key_id': sha(public_hex(self.public)),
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
        unsigned = self.receipt('allow', True, False, state=state)
        del unsigned['signature']
        record = sign(self.key, {**unsigned, 'actor': 'purchase', 'action': 'purchase_mock'})
        self.assertEqual(verify_evidence([record], self.public, simulation), sha(record))
        for key, value in [('result_hash', sha({'unrelated': 1})), ('actor', 'supplier'), ('action', 'wrong')]:
            with self.subTest(field=key), self.assertRaisesRegex(ValueError, 'exported simulation disagree'):
                changed = sign(self.key, {**unsigned, 'actor': 'purchase', 'action': 'purchase_mock', key: value})
                verify_evidence([changed], self.public, simulation)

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
