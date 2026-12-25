import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = "gemini-3.5-flash-lite";

const generateAIResponse = async (prompt) => {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  const result = response.text?.trim();

  if (!result) {
    throw new Error("AI returned an empty response");
  }

  return result;
};

// Safely extract JSON from AI response
const parseAIJson = (response) => {
  const cleaned = response
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1 || end <= start) {
      throw new Error("AI returned invalid JSON");
    }

    return JSON.parse(cleaned.substring(start, end + 1));
  }
};

const validateScore = (score) => {
  const numericScore = Number(score);

  if (
    !Number.isInteger(numericScore) ||
    numericScore < 0 ||
    numericScore > 100
  ) {
    throw new Error("AI returned an invalid score");
  }

  return numericScore;
};

// Independent AI code review with numerical score
export const reviewCode = async (language, sourceCode) => {
  if (!["javascript", "python", "cpp"].includes(language)) {
    throw new Error("Unsupported programming language");
  }

  if (!sourceCode || typeof sourceCode !== "string") {
    throw new Error("Source code is required");
  }

  if (sourceCode.length > 100000) {
    throw new Error("Source code exceeds the maximum limit");
  }

  const prompt = `
You are an experienced university programming instructor.

Review this ${language} student code.

Evaluate:
1. Correctness and logic.
2. Bugs and edge cases.
3. Code quality and readability.
4. Programming best practices.
5. Performance and efficiency.
6. Security concerns, if relevant.

Give a fair code quality score from 0 to 100.

Scoring guidelines:
- 90-100: Excellent code with correct logic and strong quality.
- 80-89: Very good code with minor improvements needed.
- 70-79: Good code with some issues.
- 60-69: Acceptable code with noticeable weaknesses.
- 40-59: Significant problems.
- 0-39: Major correctness or quality problems.

Do not invent errors.
Do not penalize code for requirements not specified.
Explain actual limitations and possible improvements.

Return ONLY a valid JSON object:
{
  "score": 90,
  "review": "Detailed Markdown code review..."
}

IMPORTANT:
- score MUST be an integer, not a string.
- score MUST be between 0 and 100.
- review MUST be a non-empty string.
- Include these headings in review:
  Overall Assessment
  Issues Found
  Code Quality
  Improvement Suggestions
  Final Feedback

SOURCE CODE:
\`\`\`${language}
${sourceCode}
\`\`\`
`;

  const response = await generateAIResponse(prompt);

  console.log("AI REVIEW RAW RESPONSE:", response);

  const parsed = parseAIJson(response);

  console.log("AI REVIEW PARSED SCORE:", parsed.score);

  const score = validateScore(parsed.score);

  if (
    typeof parsed.review !== "string" ||
    !parsed.review.trim()
  ) {
    throw new Error("AI returned an invalid code review");
  }

  return {
    score,
    review: parsed.review.trim(),
  };
};

// Generate follow-up questions after reviewer submits feedback
export const generateFollowUpQuestions = async ({
  language,
  sourceCode,
  rating,
  strengths,
  improvements,
  suggestions,
}) => {
  const prompt = `
You are an academic code-review assessment assistant.

A student has reviewed another student's ${language} code.

Generate exactly 3 short, specific follow-up questions to verify
whether the reviewer genuinely inspected and understood the code.

Consider:
- The submitted source code.
- The reviewer's rating.
- Their stated strengths.
- Their improvement suggestions.

Questions must:
- Be based on actual code details.
- Ask about reasoning, behavior, bugs, or improvements.
- Be answerable by someone who genuinely inspected the code.
- Avoid asking for information not present in the code.
- Not reveal the independent AI review.

SOURCE CODE:
${sourceCode}

REVIEWER FEEDBACK:
Rating: ${rating}/5
Strengths: ${strengths}
Improvements: ${improvements}
Suggestions: ${suggestions || "None"}

Return ONLY valid JSON:
{
  "questions": [
    "Question 1",
    "Question 2",
    "Question 3"
  ]
}
`;

  const response = await generateAIResponse(prompt);
  const parsed = parseAIJson(response);

  if (
    !Array.isArray(parsed.questions) ||
    parsed.questions.length !== 3 ||
    parsed.questions.some(
      (question) =>
        typeof question !== "string" || !question.trim()
    )
  ) {
    throw new Error("AI returned invalid follow-up questions");
  }

  return parsed.questions.map((question) => question.trim());
};

// Evaluate peer review after follow-up answers are submitted
export const evaluatePeerReview = async ({
  language,
  sourceCode,
  rating,
  strengths,
  improvements,
  suggestions,
  followUpQuestions,
  aiBaselineReview,
}) => {
  const answers = followUpQuestions
    .map(
      (item, index) =>
        `Q${index + 1}: ${item.question}\nAnswer: ${item.answer}`
    )
    .join("\n\n");

  const prompt = `
You are an impartial university code-review evaluator.

Evaluate the quality and authenticity of a student's peer review.

Compare:
1. The student's original peer feedback.
2. Their answers to AI-generated follow-up questions.
3. The independent AI code review.

Evaluate whether the student:
- Correctly understood the submitted code.
- Identified genuine strengths.
- Identified actual problems or limitations.
- Provided useful and technically accurate suggestions.
- Demonstrated understanding through follow-up answers.

Do not reward copied or vague feedback.
Do not require the student to identify every issue.
Be fair if the code has no significant problems.

The score must reflect review quality and demonstrated understanding,
not the original code's quality.

LANGUAGE: ${language}

SOURCE CODE:
${sourceCode}

STUDENT PEER REVIEW:
Rating: ${rating}/5
Strengths: ${strengths}
Improvements: ${improvements}
Suggestions: ${suggestions || "None"}

FOLLOW-UP QUESTIONS AND ANSWERS:
${answers}

INDEPENDENT AI CODE REVIEW:
${aiBaselineReview}

Return ONLY valid JSON:
{
  "score": 85,
  "evaluation": "Detailed explanation of the reviewer's accuracy, understanding, strengths and weaknesses."
}

IMPORTANT:
- score MUST be an integer between 0 and 100.
- evaluation MUST be a non-empty string.
`;

  const response = await generateAIResponse(prompt);
  const parsed = parseAIJson(response);

  const score = validateScore(parsed.score);

  if (
    typeof parsed.evaluation !== "string" ||
    !parsed.evaluation.trim()
  ) {
    throw new Error("AI returned an invalid peer review evaluation");
  }

  return {
    score,
    evaluation: parsed.evaluation.trim(),
  };
};
