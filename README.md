
## Architecture

The application follows a modular architecture:

1. Claim Extraction: Splits generated answers into individual claims.
2. Text Normalization: Normalizes text and extracts relevant tokens.
3. Evidence Matching: Compares claims with reference sentences.
4. Contradiction Checks: Evaluates numerical mismatches and basic negation differences.
5. Verdict Classification: Assigns SUPPORTED, UNSUPPORTED, or UNCERTAIN.
6. JSON Reporting: Returns structured results with evidence and explanations.

## Engineering Decisions

- Node.js built-in modules are used to avoid unnecessary dependencies.
- The checker is deterministic and does not require external AI APIs.
- Evidence is returned alongside verdicts for transparency.
- Uncertain classifications are used when evidence is incomplete or conflicting.
- Automated tests cover normal cases and selected edge cases.

## Evaluation Limitations

This implementation uses lexical overlap and basic rule-based checks.
It does not perform true semantic entailment or natural-language reasoning.

It may struggle with:
- Complex paraphrasing.
- Negation scope.
- Context-dependent claims.
- Numerical relationships.
- Multi-sentence reasoning.

The output should be treated as an initial evidence assessment,
not an authoritative factual determination.
