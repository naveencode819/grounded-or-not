const fs = require("node:fs");
const path = require("node:path");
const { checkAnswer } = require("./checker");

function readInput(filePath) {
  const resolved = path.resolve(filePath);
  const raw = fs.readFileSync(resolved, "utf8");
  return JSON.parse(raw);
}

function main() {
  try {
    const inputPath = process.argv[2];
    let input;

    if (inputPath) {
      input = readInput(inputPath);
    } else if (!process.stdin.isTTY) {
      const raw = fs.readFileSync(0, "utf8");
      input = JSON.parse(raw);
    } else {
      console.error("Usage: npm start -- examples/demo.json");
      console.error("   or: type input.json | npm run check");
      process.exitCode = 1;
      return;
    }

    const output = checkAnswer(input.referenceText, input.answerText);
    process.stdout.write(JSON.stringify(output, null, 2) + "\n");
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();
