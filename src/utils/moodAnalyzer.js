// src/utils/moodAnalyzer.js
// Reusable utility function for detecting mood from text
// Demonstrates: reusable functions, arrow functions, requiring own files, JSON handling

// ─── Mood Keyword Dictionary ─────────────────────────────────────────────────
// Each mood maps to an array of keywords that indicate that mood
const moodKeywords = {
  happy: [
    "happy", "joy", "joyful", "great", "awesome", "wonderful", "fantastic",
    "excited", "love", "amazing", "blessed", "grateful", "thankful", "cheerful",
    "delighted", "pleased", "good", "excellent", "celebrate", "laugh", "smile",
    "fun", "enjoy", "glad", "thrilled", "ecstatic", "positive", "beautiful",
    "succeed", "success", "win", "won", "perfect", "brilliant",
  ],
  sad: [
    "sad", "unhappy", "depressed", "miserable", "cry", "crying", "tears",
    "heartbroken", "grief", "loss", "lonely", "alone", "hopeless", "hurt",
    "pain", "suffer", "suffering", "regret", "disappointed", "disappointing",
    "miss", "missing", "grieve", "mourn", "sorrow", "sorrowful", "broken",
    "empty", "dark", "despair", "helpless", "worthless", "failure", "failed",
  ],
  angry: [
    "angry", "anger", "furious", "frustrated", "mad", "rage", "hate", "hatred",
    "annoyed", "irritated", "upset", "outraged", "disgusted", "fed up", "sick of",
    "terrible", "horrible", "awful", "worst", "stupid", "idiot", "unfair",
    "injustice", "betrayed", "lied", "cheated",
  ],
  anxious: [
    "anxious", "anxiety", "worried", "worry", "nervous", "stress", "stressed",
    "panic", "fear", "scared", "afraid", "overwhelmed", "pressure", "tense",
    "uncertain", "confused", "lost", "dread", "terrified", "restless",
    "insecure", "doubt", "unsure", "uneasy",
  ],
  excited: [
    "excited", "excitement", "thrilled", "can't wait", "looking forward",
    "pumped", "energetic", "enthusiastic", "motivated", "inspired", "eager",
    "passionate", "fired up", "ready", "adventure", "opportunity", "new",
    "beginning", "start", "launch", "dream", "goal",
  ],
};

// ─── Main Mood Detection Function ────────────────────────────────────────────
// Analyzes text content and returns detected mood
// Returns: { mood: string, confidence: number, matchedKeywords: string[] }
const analyzeMood = (text) => {
  if (!text || typeof text !== "string") {
    console.log("⚠️  No text provided for mood analysis, defaulting to neutral");
    return { mood: "neutral", confidence: 0, matchedKeywords: [] };
  }

  // Convert text to lowercase for case-insensitive matching
  const lowerText = text.toLowerCase();

  console.log("🧠 Analyzing mood for text:", lowerText.substring(0, 50) + "...");

  // Track scores for each mood
  const moodScores = {};
  const matchedKeywords = {};

  // Loop through each mood and its keywords
  for (const [mood, keywords] of Object.entries(moodKeywords)) {
    moodScores[mood] = 0;
    matchedKeywords[mood] = [];

    for (const keyword of keywords) {
      // Check if keyword exists in text
      if (lowerText.includes(keyword)) {
        moodScores[mood]++;
        matchedKeywords[mood].push(keyword);
      }
    }
  }

  // Debug log: show all mood scores
  console.log("📊 Mood scores:", moodScores);

  // Find the mood with highest score
  let detectedMood = "neutral";
  let highestScore = 0;

  for (const [mood, score] of Object.entries(moodScores)) {
    if (score > highestScore) {
      highestScore = score;
      detectedMood = mood;
    }
  }

  // Calculate confidence as a percentage (max keywords matched / total keywords for that mood)
  const confidence =
    highestScore > 0
      ? Math.min(Math.round((highestScore / 5) * 100), 100)
      : 0;

  const result = {
    mood: detectedMood,
    confidence,
    matchedKeywords: matchedKeywords[detectedMood] || [],
  };

  console.log(`✅ Detected mood: "${detectedMood}" (confidence: ${confidence}%)`);

  return result;
};

// ─── Helper: Get mood emoji ───────────────────────────────────────────────────
// Reusable function to get emoji for a mood
const getMoodEmoji = (mood) => {
  const emojis = {
    happy: "😊",
    sad: "😢",
    angry: "😠",
    anxious: "😰",
    excited: "🎉",
    neutral: "😐",
  };
  return emojis[mood] || "😐";
};

// Export reusable functions
module.exports = { analyzeMood, getMoodEmoji };
