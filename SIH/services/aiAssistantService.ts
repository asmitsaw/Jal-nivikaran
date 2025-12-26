// AI Agricultural Assistant Service
// Uses OpenRouter API with Gemini 3 Pro Preview model

// Get API key from environment - MUST be set in .env file
const OPENROUTER_API_KEY = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || "";
// List of models to try in order (fallback strategy)
const MODELS = [
  "google/gemini-2.0-flash-exp:free",
  "google/gemini-exp-1206:free",
  "meta-llama/llama-3.2-11b-vision-instruct:free",
];
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

// Timeout for API requests (30 seconds - increased for reliability)
const API_TIMEOUT = 30000;

export interface ChatMessage {
  id: string;
  text: string;
  sender: "user" | "assistant";
  timestamp: number;
  type?: "text" | "suggestion";
}

export interface AIResponse {
  message: string;
  suggestions?: string[];
  confidence?: number;
}

/**
 * Helper function to make API calls with timeout
 */
const fetchWithTimeout = async (
  url: string,
  options: RequestInit,
  timeout: number = API_TIMEOUT
): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    console.log(`⏱️  Request timeout after ${timeout}ms`);
    controller.abort();
  }, timeout);

  try {
    console.log(`📡 Making request to: ${url.split('?')[0]}`);
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      console.error("❌ Request aborted - timeout or cancelled");
    }
    throw error;
  }
};

/**
 * Get fallback response when API is unavailable
 */
const getFallbackResponse = (userMessage: string): string => {
  const lowerMessage = userMessage.toLowerCase();

  // Provide context-aware fallback responses
  if (
    lowerMessage.includes("pest") ||
    lowerMessage.includes("insect") ||
    lowerMessage.includes("bug")
  ) {
    return "For pest management, I recommend: 1) Identify the pest correctly, 2) Use organic methods first (neem oil, insecticidal soap), 3) Apply chemical pesticides only if organic methods fail, 4) Follow local agricultural guidelines. Please consult your local agricultural extension office for specific pest identification and treatment.";
  }

  if (
    lowerMessage.includes("water") ||
    lowerMessage.includes("irrigation") ||
    lowerMessage.includes("rain")
  ) {
    return "For irrigation management: 1) Water early morning or late evening to reduce evaporation, 2) Check soil moisture before watering, 3) Use drip irrigation when possible to save water, 4) Monitor weather forecasts to adjust watering. Contact your local water management authority for region-specific guidelines.";
  }

  if (
    lowerMessage.includes("soil") ||
    lowerMessage.includes("fertilizer") ||
    lowerMessage.includes("nitrogen") ||
    lowerMessage.includes("phosphorus") ||
    lowerMessage.includes("potassium")
  ) {
    return "For soil health: 1) Get your soil tested regularly, 2) Add organic matter (compost, manure) to improve soil structure, 3) Use balanced fertilizers based on soil test results, 4) Practice crop rotation to maintain soil fertility. Visit your nearest soil testing laboratory for detailed analysis.";
  }

  if (
    lowerMessage.includes("crop") ||
    lowerMessage.includes("plant") ||
    lowerMessage.includes("seed")
  ) {
    return "For crop selection and management: 1) Choose crops suited to your climate and soil, 2) Use certified seeds from authorized dealers, 3) Follow recommended spacing and planting dates, 4) Monitor crop health regularly. Consult your local agricultural extension office for crop-specific guidance.";
  }

  // Default fallback
  return "I'm currently experiencing high demand on my AI service. However, I can still help: 1) Consult your local agricultural extension office for expert advice, 2) Check weather forecasts for farming decisions, 3) Get your soil tested regularly at your nearest lab, 4) Use certified seeds and follow recommended planting practices. Please try again in a few moments. For immediate help, contact your local agricultural expert.";
};

/**
 * Send a message to the AI Agricultural Assistant with retry logic
 * @param message - User's question or query
 * @param context - Optional context about the farm/crop
 * @param retryCount - Internal retry counter
 * @returns AI response with suggestions
 */
export const sendMessageToAI = async (
  message: string,
  context?: {
    cropType?: string;
    region?: string;
    season?: string;
    soilType?: string;
  },
  retryCount: number = 0,
  modelIndex: number = 0
): Promise<AIResponse> => {
  try {
    const currentModel = MODELS[modelIndex];
    console.log(`🤖 Sending message to AI Assistant... (attempt ${retryCount + 1}, model: ${currentModel})`);

    // Debug: Check API key
    const keyExists = !!OPENROUTER_API_KEY;
    const keyLength = OPENROUTER_API_KEY?.length || 0;
    console.log(`🔑 API Key Status: ${keyExists ? `Present (${keyLength} chars)` : "Missing"}`);

    // If no API key is configured, use fallback immediately
    if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY.trim() === "") {
      console.log("⚠️  No OpenRouter API key configured. Using fallback response.");
      const fallbackMessage = getFallbackResponse(message);
      return {
        message: fallbackMessage,
        suggestions: generateSuggestions(),
        confidence: 0,
      };
    }

    const contextStr = context
      ? `
Context:
- Crop: ${context.cropType || "Not specified"}
- Region: ${context.region || "Not specified"}
- Season: ${context.season || "Not specified"}
- Soil Type: ${context.soilType || "Not specified"}
`
      : "";

    const systemPrompt = `You are an expert agricultural assistant helping Indian farmers with crop management, pest control, irrigation, soil health, and farming best practices. 
You provide practical, actionable advice based on local farming conditions.
Keep responses concise, clear, and in simple language.
Always provide 2-3 practical suggestions when relevant.
Focus on sustainable and cost-effective solutions.`;

    const userPrompt = `${contextStr}

User Question: ${message}

Provide a helpful response with practical advice. If relevant, suggest 2-3 specific actions the farmer can take.`;

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: userPrompt,
            },
          ],
        },
      ],
      systemInstruction: {
        parts: [
          {
            text: systemPrompt,
          },
        ],
      },
    };

    const response = await fetchWithTimeout(
      OPENROUTER_API_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "HTTP-Referer": "https://jalnivikaran.app",
          "X-Title": "JalNivikaran",
        },
        body: JSON.stringify({
          model: currentModel,
          messages: [
            {
              role: "system",
              content: `You are an expert agricultural assistant helping Indian farmers with crop management, pest control, irrigation, soil health, and farming best practices. 
You provide practical, actionable advice based on local farming conditions.
Keep responses concise, clear, and in simple language.
Always provide 2-3 practical suggestions when relevant.
Focus on sustainable and cost-effective solutions.`,
            },
            {
              role: "user",
              content: userPrompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 500,
        }),
      }
    );

    if (!response.ok) {
      const status = response.status;
      let errorText = "";

      try {
        errorText = await response.text();
      } catch (e) {
        errorText = "Unable to read error response";
      }

      console.error(`API Error ${status}:`, errorText.slice(0, 200));

      // Handle quota exceeded (429) or server errors - try next model
      if (status === 429 || status >= 500) {
        console.log(`⚠️ Model ${currentModel} failed with status ${status}.`);

        if (modelIndex < MODELS.length - 1) {
          console.log(`🔄 Switching to fallback model: ${MODELS[modelIndex + 1]}`);
          return sendMessageToAI(message, context, 0, modelIndex + 1);
        }

        console.log("⚠️ All models exhausted or rate limited. Using fallback response.");
        throw new Error(`All models failed. Last error: ${status}`);
      }

      // Handle authentication errors (401, 403)
      if (status === 401 || status === 403) {
        console.log("⚠️  API authentication failed. Check your API key.");
        throw new Error(`Gemini API authentication failed (${status})`);
      }

      // For other errors, try once more if this is first attempt
      if (retryCount < 1) {
        console.log(`⏳ Retrying after error ${status}...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        return sendMessageToAI(message, context, retryCount + 1, modelIndex);
      }

      throw new Error(`Gemini API error: ${status}`);
    }

    const data = await response.json();
    console.log("📡 AI response received");

    // OpenRouter uses different response format than Gemini
    const responseText =
      data.choices?.[0]?.message?.content || "";

    // Log the full data if response is empty for debugging
    if (!responseText) {
      console.log("⚠️ Empty response received. Full data:", JSON.stringify(data, null, 2));
    }

    if (!responseText) {
      throw new Error("No response from AI - empty response");
    }

    console.log("✅ AI response processed");

    // Extract suggestions if present
    const suggestions = extractSuggestions(responseText);

    return {
      message: responseText,
      suggestions,
      confidence: 85,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("❌ AI Assistant error:", errorMsg);

    // Handle timeout/abort errors
    if (error instanceof Error && error.name === 'AbortError') {
      console.log("⏱️  Request timed out. Using fallback response.");
    }

    // Handle network errors - retry once
    if (errorMsg.includes("Network request failed") && retryCount < 1) {
      console.log("⚠️ Network error detected. Retrying...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      return sendMessageToAI(message, context, retryCount + 1, modelIndex);
    }

    // Return a helpful fallback message instead of throwing
    const fallbackMessage = getFallbackResponse(message);
    return {
      message: fallbackMessage,
      suggestions: generateSuggestions(),
      confidence: 0,
    };
  }
};

/**
 * Get quick farming tips based on season and crop
 */
export const getSeasonalTips = async (
  cropType: string,
  season: string
): Promise<string[]> => {
  try {
    console.log(`🌾 Getting seasonal tips for ${cropType} in ${season}...`);

    const prompt = `As an agricultural expert, provide 5 specific, actionable tips for growing ${cropType} during ${season} season in India. 
Format as a numbered list with brief, practical advice.`;

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
    };

    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODELS[0],
        messages: [
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    const responseText =
      data.choices?.[0]?.message?.content || "";

    return parseNumberedList(responseText);
  } catch (error) {
    console.error("❌ Failed to get seasonal tips:", error);
    return getDefaultTips(cropType, season);
  }
};

/**
 * Get pest management advice
 */
export const getPestAdvice = async (
  pestName: string,
  cropType: string
): Promise<string> => {
  try {
    console.log(`🐛 Getting pest management advice for ${pestName}...`);

    const prompt = `As a pest management expert, provide practical advice for controlling ${pestName} on ${cropType} crops in India.
Include:
1. Identification signs
2. Prevention methods
3. Organic control methods
4. Chemical options (if needed)
5. When to seek professional help

Keep it concise and actionable.`;

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
    };

    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODELS[0],
        messages: [
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "Unable to fetch pest advice";
  } catch (error) {
    console.error("❌ Failed to get pest advice:", error);
    return "Please consult a local agricultural expert for pest management.";
  }
};

/**
 * Get irrigation recommendations
 */
export const getIrrigationAdvice = async (
  cropType: string,
  soilType: string,
  season: string
): Promise<string> => {
  try {
    console.log(`💧 Getting irrigation advice...`);

    const prompt = `As an irrigation expert, provide specific irrigation recommendations for:
- Crop: ${cropType}
- Soil Type: ${soilType}
- Season: ${season}

Include:
1. Optimal watering frequency
2. Water quantity per irrigation
3. Best time of day to irrigate
4. Signs of over/under watering
5. Water conservation tips

Keep it practical and region-specific for India.`;

    const requestBody = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
    };

    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODELS[0],
        messages: [
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "Unable to fetch irrigation advice";
  } catch (error) {
    console.error("❌ Failed to get irrigation advice:", error);
    return "Please consult local water management resources for irrigation guidance.";
  }
};

/**
 * Extract suggestions from response text
 */
const extractSuggestions = (text: string): string[] => {
  const suggestions: string[] = [];
  const lines = text.split("\n");

  for (const line of lines) {
    // Look for numbered items or bullet points
    if (/^[\d\-•*]\s/.test(line.trim())) {
      const suggestion = line.replace(/^[\d\-•*]\s*\.?\s*/, "").trim();
      if (suggestion.length > 0 && suggestion.length < 200) {
        suggestions.push(suggestion);
      }
    }
  }

  return suggestions.slice(0, 3); // Return max 3 suggestions
};

/**
 * Parse numbered list from response
 */
const parseNumberedList = (text: string): string[] => {
  const items: string[] = [];
  const lines = text.split("\n");

  for (const line of lines) {
    if (/^\d+[\.\)]\s/.test(line.trim())) {
      const item = line.replace(/^\d+[\.\)]\s*/, "").trim();
      if (item.length > 0) {
        items.push(item);
      }
    }
  }

  return items;
};

/**
 * Default tips if API fails
 */
const getDefaultTips = (cropType: string, season: string): string[] => {
  return [
    `Prepare soil with adequate organic matter before ${season} planting`,
    `Monitor weather patterns and adjust irrigation accordingly`,
    `Use quality seeds suited for ${season} conditions`,
    `Implement crop rotation to maintain soil health`,
    `Regular pest and disease monitoring is essential`,
  ];
};

/**
 * Generate conversation suggestions based on context
 */
export const generateSuggestions = (context?: {
  cropType?: string;
  hasIssue?: boolean;
}): string[] => {
  const baseSuggestions = [
    "What's the best irrigation schedule?",
    "How to prevent common pests?",
    "Soil health tips",
    "Fertilizer recommendations",
    "Weather-based farming advice",
  ];

  if (context?.cropType) {
    return [
      `Best practices for ${context.cropType}`,
      `${context.cropType} pest management`,
      `Seasonal care for ${context.cropType}`,
      ...baseSuggestions,
    ];
  }

  if (context?.hasIssue) {
    return [
      "Identify plant disease",
      "Pest control methods",
      "Soil problem solutions",
      "Water management help",
      ...baseSuggestions,
    ];
  }

  return baseSuggestions;
};
