function isTransientGeminiError(status, message = '') {
  const normalizedMessage = `${status} ${message}`.toLowerCase();

  return (
    status === 429 ||
    status === 503 ||
    normalizedMessage.includes('high demand') ||
    normalizedMessage.includes('overloaded') ||
    normalizedMessage.includes('temporarily unavailable') ||
    normalizedMessage.includes('rate limit') ||
    normalizedMessage.includes('try again later')
  );
}

function getUserFriendlyGeminiMessage(status, message = '') {
  if (isTransientGeminiError(status, message)) {
    return '今は少し混み合っているため、しばらく待ってからもう一度お試しください。';
  }

  return '診断に失敗しました。しばらくしてからもう一度お試しください。';
}

export { getUserFriendlyGeminiMessage, isTransientGeminiError };
