
const test = require("node:test");
const assert = require("node:assert/strict");
const { checkAnswer, splitClaims } = require("../src/checker");

test("1. Detects supported claims", () => {
  const result = checkAnswer(
    "The platform supports English and Hindi.",
    "The platform supports English and Hindi."
  );

  assert.equal(result.results[0].verdict, "SUPPORTED");
});

test("2. Detects unsupported claims", () => {
  const result = checkAnswer(
    "The platform supports English and Hindi.",
    "Satellite navigation is available worldwide."
  );

  assert.equal(result.results[0].verdict, "UNSUPPORTED");
});

test("3. Detects partially supported claims", () => {
  const result = checkAnswer(
    "The service is used by hospitals in several regions.",
    "The service is used by hospitals in several regions and reduces administrative costs."
  );

  assert.equal(result.results[0].verdict, "UNCERTAIN");
});

test("4. Detects numerical contradictions", () => {
  const result = checkAnswer(
    "The company was founded in 2018.",
    "The company was founded in 2020."
  );

  assert.equal(result.results[0].verdict, "UNSUPPORTED");
});

test("5. Detects negation mismatch", () => {
  const result = checkAnswer(
    "The service is not available.",
    "The service is available."
  );

  assert.equal(result.results[0].verdict, "UNSUPPORTED");
});

test("6. Identifies conflicting reference information", () => {
  const result = checkAnswer(
    "The company was founded in 2018. The company was founded in 2020.",
    "The company was founded in 2020."
  );

  assert.equal(result.results[0].verdict, "UNCERTAIN");
});

test("7. Handles multiple claims", () => {
  const result = checkAnswer(
    "The platform supports English. It was released in 2024.",
    "The platform supports English. It was released in 2024."
  );

  assert.equal(result.summary.total, 2);
  assert.equal(result.summary.supported, 2);
});

test("8. Handles empty reference text", () => {
  assert.throws(
    () => checkAnswer("", "A claim."),
    /Reference text/
  );
});

test("9. Handles empty answer text", () => {
  assert.throws(
    () => checkAnswer("A reference.", ""),
    /Answer text/
  );
});

test("10. Extracts multiple claims", () => {
  const claims = splitClaims("First claim. Second claim!");

  assert.equal(claims.length, 2);
});

test("11. Returns evidence and explanations", () => {
  const result = checkAnswer(
    "The platform supports English.",
    "The platform supports English."
  );

  assert.ok(result.results[0].evidence.length > 0);
  assert.ok(result.results[0].explanation.length > 0);
});

test("12. Rejects invalid input types", () => {
  assert.throws(
    () => checkAnswer(null, "A claim."),
    /must both be strings/
  );
});
