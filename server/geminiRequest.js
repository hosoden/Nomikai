function buildGeminiRequest(imageDataUrl, systemPrompt) {
  return {
    contents: [
      {
        role: 'user',
        parts: [
          { text: 'この忘年会の写真を、真面目な視点と楽しい視点の両方から採点してください。' },
          { inline_data: { mime_type: 'image/jpeg', data: imageDataUrl.split(',')[1] } }
        ]
      }
    ],
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'object',
        properties: {
          mainCharacter: { type: 'string' },
          photoDeviation: { type: 'integer', minimum: 40, maximum: 100 },
          rank: { type: 'string' },
          title: { type: 'string' },
          summary: { type: 'string' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                score: { type: 'integer', minimum: 40, maximum: 100 },
                comment: { type: 'string' }
              },
              required: ['name', 'score', 'comment']
            }
          }
        },
        required: ['mainCharacter', 'photoDeviation', 'rank', 'title', 'summary', 'items']
      }
    }
  };
}

export { buildGeminiRequest };
