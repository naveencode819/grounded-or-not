

# Grounded or Not — Evidence-Based AI Answer Checker

A small, deterministic Node.js tool that checks whether claims in an AI-generated answer are supported by a reference document.

It is designed for a support-assistant scenario: a policy document is the source of truth, and the checker evaluates the answer against that document instead of assuming the answer is correct.

## What it does

- Accepts reference text and an AI-generated answer.
- Splits the answer into individual claims.
- Compares each claim with sentences in the reference.
- Labels each claim as:
  - **SUPPORTED** — strong text overlap with matching evidence.
  - **UNSUPPORTED** — no meaningful matching evidence, or a detected contradiction such as a conflicting number or negation.
  - **UNCERTAIN** — some relevant wording is present, but the evidence is not strong enough to confirm the claim.
- Returns evidence and an explanation for each claim.
- Provides an overall summary of the verdicts.

The checker uses deterministic text-processing rules and Node.js built-in modules. It does not require a paid API, external AI model, or third-party package.

## Requirements

- Node.js 18 or later
- npm

## Run the project

Clone the repository and open its folder:

```bash
git clone https://github.com/naveencode819/grounded-or-not.git
cd grounded-or-not
```

Run the example:

```bash
npm start
```

Run the tests:

```bash
npm test
```

Run the checker with a different JSON input file:

```bash
node src/cli.js examples/demo.json
```

## Input format

The CLI accepts a JSON file with two string properties: `reference` and `answer`.

Example:

```json
{
  "reference": "Customers can contact support by email from Monday to Friday.",
  "answer": "Customers can contact support by email from Monday to Friday. Support is available 24 hours a day."
}
```

You can use the example files in the `examples/` directory or create your own JSON file with the same structure.

## Example cases

The repository includes examples covering:

- **Supported:** the answer makes a claim that is stated in the reference.
- **Unsupported:** the answer introduces information that is not present in the reference.
- **Uncertain:** the answer has some overlap with the reference, but the available evidence does not clearly establish the claim.
- **Numerical mismatch:** the answer gives a different year or number from the reference.
- **Negation mismatch:** the answer reverses a positive or negative statement.

## Project structure

```text
grounded-or-not/
├── examples/
│   ├── demo.json
│   ├── supported.json
│   └── unsupported.json
├── src/
│   ├── checker.js
│   └── cli.js
├── test/
│   └── checker.test.js
├── .gitignore
├── package.json
└── README.md
```

## How it works

1. **Claim extraction:** splits the answer into individual sentence-level claims.
2. **Text normalization:** normalizes text and removes common stop words before comparison.
3. **Evidence matching:** compares claim terms with sentences in the reference and ranks potential evidence.
4. **Basic contradiction checks:** checks for mismatched numbers and negation.
5. **Verdict assignment:** applies simple overlap thresholds and contradiction rules to assign a verdict.
6. **Result reporting:** returns the verdict, evidence, explanation, and summary as JSON.

## Design decisions

I chose a deterministic approach because the assignment does not require a paid API or an external model. This makes the checker easy to run, inspect, and test.

I kept claim evaluation separate from the CLI so the core `checkAnswer` function can also be imported and tested independently.

The checker uses three verdicts rather than forcing every claim into a yes/no decision. This allows it to identify cases where the reference contains related information but does not clearly support the answer.

## Limitations

This is a lightweight baseline, not a full semantic fact-checker.

- It relies mainly on keyword overlap, so a valid paraphrase may be marked uncertain or unsupported.
- Shared keywords can create a misleading match even when the meaning is different.
- Number and negation checks are basic and do not fully understand context, units, or negation scope.
- Claims are evaluated against individual reference sentences; evidence spread across multiple sentences may be missed.
- It does not yet identify important facts omitted from the answer.

## What I would improve with more time

I would improve evidence matching so that it understands paraphrases and evaluates the meaning of a claim against the reference, while continuing to show the exact supporting evidence. I would also add tests for more complex numerical and negation cases.

