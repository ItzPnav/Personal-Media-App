# 🧠 COMPLEX PROMPT STRUCTURE (FUTURE-PROOF)

This is your **official format** going forward.

---

## 1️⃣ Extension Prompt (New Feature)

```
EXTENSION — <Feature Name>

Describe what is being added.
Assume all previous features exist.

Expected Behavior:
- Bullet points of user-visible behavior

UX Constraints:
- What must NOT change
- What must feel instant / smooth

Architecture Notes:
- Where this logic lives
- What must remain isolated
```

---

## 2️⃣ Fix Prompt (Bug / Issue)

```
FIX — <Short Description>

Describe what is broken.

Expected Behavior:
- Exact correct behavior

Constraints:
- What must not be affected
- Where the fix applies
```

---

## 3️⃣ Interaction Rule Prompt

```
INTERACTION — <Area>

Define click / double-click / empty-space behavior.
Ensure consistency with existing rules.
```

---

## 4️⃣ Viewer / Media Feature Prompt

```
FEATURE — <Viewer Name>

Supported actions
Performance requirements
Integration rules
```

---

## 5️⃣ Save / Data Safety Prompt

```
DATA — Save & Conflict Handling

When data changes:
- Prompt user
- Explicit confirmation
- No silent overwrite
```

---

## 🔑 Golden Rules (Always Implied)

* No regression
* No duplication
* Desktop-grade UX
* Performance over flash
* Isolation over coupling
