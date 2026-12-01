# ACC TEST candidate: top four strongest T1 players must be starters

- In Team B single-team suggestions, protect four strongest eligible T1 players as starters before distributing remaining places by 3/4 rotation.
- For a partially selected team, conflicting manual reserves trigger explicit confirmation before regenerating the suggestion; saved plan is never changed without subsequent save.
- Keeps all pre-existing automatic selection and DS tests; added regression tests top4-strikers-required.test.cjs.
- Does not assign actual building roles until tactical plan stage; strongest four should be assigned Strikers by tactical stage.
- No DB write, not deployed, authenticated visual check not performed.
