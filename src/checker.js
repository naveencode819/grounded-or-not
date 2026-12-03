
const NEGATIONS = new Set([
  "not", "no", "never", "without", "neither",
  "cannot", "can't", "doesn't", "isn't", "aren't",
  "wasn't", "weren't", "didn't", "won't"
]);

const STOP_WORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were",
  "be", "been", "being", "and", "or", "but",
  "to", "of", "in", "on", "at", "for", "from",
  "with", "by", "as", "it", "this", "that",
  "these", "those", "its", "their", "there",
  "has", "have", "had", "do", "does", "did"
]);

function normalize(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text) {
  return normalize(text).split(" ").filter(Boolean);
}

function contentTokens(text) {
  return tokenize(text).filter(
    token => !STOP_WORDS.has(token)
  );
}

function splitClaims(answer) {
  return answer
    .split(/(?<=[.!?])\s+|\n+/)
    .map(item => item.trim())
    .filter(Boolean)
    .map(item => item.replace(/[.!?]+$/, "").trim())
    .filter(Boolean);
}

function sentenceList(reference) {
  return reference
    .split(/(?<=[.!?])\s+|\n+/)
    .map(item => item.trim())
    .filter(Boolean);
}

function extractNumbers(text) {
  return normalize(text).match(/\b\d+(?:\.\d+)?\b/g) || [];
}

function hasNegation(text) {
  return tokenize(text).some(token => NEGATIONS.has(token));
}

function calculateOverlap(claim, evidence) {
  const claimTokens = new Set(contentTokens(claim));
  const evidenceTokens = new Set(contentTokens(evidence));

  if (claimTokens.size === 0) return 0;

  const matched = [...claimTokens].filter(
    token => evidenceTokens.has(token)
  );

  return matched.length / claimTokens.size;
}

function evaluateEvidence(claim, evidence) {
  const overlap = calculateOverlap(claim, evidence);

  const claimNumbers = extractNumbers(claim);
  const evidenceNumbers = extractNumbers(evidence);

  // A numerical mismatch is a potential contradiction.
  const numberMismatch =
    claimNumbers.length > 0 &&
    evidenceNumbers.length > 0 &&
    !claimNumbers.every(number => evidenceNumbers.includes(number));

  // Compare simple negation polarity.
  const negationMismatch =
    hasNegation(claim) !== hasNegation(evidence);

  return {
    evidence,
    overlap,
    numberMismatch,
    negationMismatch
  };
}

function checkClaim(claim, sentences) {
  const ranked = sentences
    .map(sentence => evaluateEvidence(claim, sentence))
    .filter(item => item.overlap >= 0.35)
    .sort((a, b) => b.overlap - a.overlap);

  if (ranked.length === 0) {
    return {
      claim,
      verdict: "UNSUPPORTED",
      evidence: [],
      explanation:
        "No sufficiently relevant evidence was found in the reference text."
    };
  }

  const best = ranked[0];

  // Multiple relevant sources disagree.
  const conflictingEvidence = ranked
  .slice(1)
  .some(item =>
    item.overlap >= 0.50 &&
    (
      item.numberMismatch ||
      item.negationMismatch
    )
  );

  if (conflictingEvidence) {
    return {
      claim,
      verdict: "UNCERTAIN",
      evidence: ranked.map(item => item.evidence),
      explanation:
        "Relevant reference sentences contain potentially conflicting information. Human review is recommended."
    };
  }

  // Direct numerical or negation contradiction.
  if (best.numberMismatch || best.negationMismatch) {
    return {
      claim,
      verdict: "UNSUPPORTED",
      evidence: [best.evidence],
      explanation:
        "The closest reference evidence conflicts with the claim's numerical value or negation."
    };
  }

  // Strong lexical evidence.
  if (best.overlap >= 0.90) {
    return {
      claim,
      verdict: "SUPPORTED",
      evidence: [best.evidence],
      explanation:
        "The claim has strong term-level alignment with the reference evidence. This is lexical support, not proof of semantic entailment."
    };
  }

  // Partial evidence.
  if (best.overlap >= 0.35) {
    return {
      claim,
      verdict: "UNCERTAIN",
      evidence: [best.evidence],
      explanation:
        `Partial evidence overlap (${Math.round(best.overlap * 100)}%). The reference does not establish the complete claim.`
    };
  }

  return {
    claim,
    verdict: "UNSUPPORTED",
    evidence: [],
    explanation:
      "The reference text does not adequately support the claim."
  };
}

function checkAnswer(referenceText, answerText) {
  if (
    typeof referenceText !== "string" ||
    typeof answerText !== "string"
  ) {
    throw new TypeError(
      "referenceText and answerText must both be strings."
    );
  }

  if (!referenceText.trim()) {
    throw new Error("Reference text must not be empty.");
  }

  if (!answerText.trim()) {
    throw new Error("Answer text must not be empty.");
  }

  const claims = splitClaims(answerText);

  if (claims.length === 0) {
    throw new Error("No claims could be extracted from the answer.");
  }

  const sentences = sentenceList(referenceText);

  const results = claims.map(claim =>
    checkClaim(claim, sentences)
  );

  return {
    summary: {
      total: results.length,
      supported: results.filter(
        item => item.verdict === "SUPPORTED"
      ).length,
      unsupported: results.filter(
        item => item.verdict === "UNSUPPORTED"
      ).length,
      uncertain: results.filter(
        item => item.verdict === "UNCERTAIN"
      ).length
    },
    results
  };
}

module.exports = {
  checkAnswer,
  splitClaims
};
