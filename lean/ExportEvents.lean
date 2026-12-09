import Lean

namespace ExportEvents

-- A fresh executed, non-delegation receipt produces one exported worker event.
def emits (executed delegation : Bool) := executed && !delegation

structure Check where
  actor : Bool
  action : Bool
  version : Bool
  task : Bool
  deriving DecidableEq

def agrees (c : Check) := c.actor && c.action && c.version && c.task
/-- The Python adapter first checks equal list lengths, then checks each zipped pair. -/
def accepts (observe : α → β → Check) (workers : List α) (events : List β) :=
  decide (workers.length = events.length) && (workers.zip events).all fun pair =>
    agrees (observe pair.1 pair.2)

theorem accepted_iff (observe : α → β → Check) (workers : List α) (events : List β) :
    accepts observe workers events = true ↔ workers.length = events.length ∧
      ∀ p ∈ workers.zip events, (observe p.1 p.2).actor = true ∧
        (observe p.1 p.2).action = true ∧ (observe p.1 p.2).version = true ∧
        (observe p.1 p.2).task = true := by
  simp [accepts, agrees, and_assoc]

theorem no_delegation_event (executed : Bool) : emits executed true = false := by
  cases executed <;> decide

def bools := [false, true]
def table := Id.run do
  let mut events : Array Lean.Json := #[]
  let mut accepted : Array Lean.Json := #[]
  for executed in bools do
    for delegation in bools do
      if emits executed delegation then events := events.push (Lean.toJson [executed, delegation])
  for actor in bools do
    for action in bools do
      for version in bools do
        for task in bools do
          if agrees ⟨actor, action, version, task⟩ then
            accepted := accepted.push (Lean.toJson [actor, action, version, task])
  return Lean.Json.mkObj [("emits", Lean.toJson events), ("matches", Lean.toJson accepted)]
end ExportEvents

def main : IO Unit := IO.println ExportEvents.table.compress
