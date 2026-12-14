import Lean

namespace ReceiptEffects

inductive Decision where | allow | deny | review deriving DecidableEq

/-- A cache match can be observed before policy evaluation rejects a replay.
    Only an allowed cache hit returns the cached result; it performs no fresh effect. -/
def consistent (decision : Decision) (executed cached : Bool) : Bool :=
  match decision with
  | .allow => executed != cached
  | .deny | .review => !executed

theorem execution_requires_fresh_allow (d : Decision) (cached : Bool)
    (h : consistent d true cached = true) : d = .allow ∧ cached = false := by
  cases d <;> cases cached <;> simp_all [consistent]

theorem allowed_replay (executed : Bool) :
    consistent .allow executed true = true ↔ executed = false := by
  cases executed <;> decide

theorem nonallow_forbids_effect (d : Decision) (h : d ≠ .allow) (ex hit : Bool) :
    consistent d ex hit = true ↔ ex = false := by
  cases d <;> cases ex <;> cases hit <;> simp_all [consistent]

def label : Decision → String
  | .allow => "allow" | .deny => "deny" | .review => "review_required"

def hasResult : Decision → Bool
  | .allow => true | .deny | .review => false

theorem result_iff_allowed (d : Decision) : hasResult d = true ↔ d = .allow := by
  cases d <;> decide

def rows := Id.run do
  let mut result : Array Lean.Json := #[]
  for d in [Decision.allow, .deny, .review] do
    for ex in [false, true] do
      for hit in [false, true] do
        if consistent d ex hit then
          result := result.push <| Lean.Json.arr #[Lean.toJson (label d), Lean.toJson ex, Lean.toJson hit, Lean.toJson (hasResult d)]
  return result

end ReceiptEffects

def main : IO Unit := IO.println (Lean.toJson ReceiptEffects.rows).compress
