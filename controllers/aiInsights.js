function getInsight(weights) {
  if (!weights || weights.length < 3) {
    return {
      text: "Add at least 3 progress entries to unlock AI insights 🤖",
      type: "neutral"
    };
  }

  const first = weights[0];
  const last = weights[weights.length - 1];
  const diff = last - first;

  if (diff < -1) {
    return {
      text: "🔥 Great progress! You are consistently losing weight.",
      type: "positive"
    };
  }

  if (diff > 1) {
    return {
      text: "⚠️ Weight gain detected. Consider improving diet or workouts.",
      type: "negative"
    };
  }

  return {
    text: "📊 Weight is stable. Stay consistent for better results.",
    type: "neutral"
  };
}

module.exports = { getInsight };
