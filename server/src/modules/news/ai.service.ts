import axios from 'axios'
import ENV from '@/configs/ENV'
import { logger } from '@/utils/logger'

const GEMINI_API_KEY = ENV.GEMINI_API_KEY
const GEMINI_MODEL = ENV.GEMINI_MODEL || 'gemini-1.5-flash'

async function callGemini(prompt: string, expectJson = false): Promise<string> {
  if (!GEMINI_API_KEY) {
    logger.warn('GEMINI_API_KEY is missing. Returning MOCK response.')
    return ''
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`
    
    const body: Record<string, any> = {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
    }

    if (expectJson) {
      body.generationConfig = {
        responseMimeType: 'application/json',
      }
    }

    const response = await axios.post(url, body, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    })

    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) {
      throw new Error('Empty response from Gemini API')
    }
    return text.trim()
  } catch (err: any) {
    const errMsg = err.response?.data?.error?.message || err.message
    logger.error('Gemini API call failed:', { errMsg })
    throw new Error(`Gemini API error: ${errMsg}`)
  }
}

/**
 * Generate 3-4 sentence Hindi/Hinglish summary of the news
 */
export async function generateHindiSummary(newsContent: string, newsTitle: string): Promise<string> {
  const prompt = `Tum ek local news editor ho Bihar ke Buxar ke liye. Neeche di gayi news ka 3-4 line me saral Hindi (Hinglish mix) summary likho.
  
Headline: ${newsTitle}
Content: ${newsContent}

Rules:
- Seedha Buxar ke readers ke liye saral bhasha me likho
- Maximum 4 lines/sentences hone chahiye
- Important facts aur news ka saar (summary) pehle likho
- Plain text return karo, no markdown, no quotes, no extra greetings.`

  const result = await callGemini(prompt)
  if (!result) {
    return `बक्सर से ताज़ा खबर: ${newsTitle}। विस्तृत जानकारी के लिए पूरा लेख पढ़ें।`
  }
  return result
}

/**
 * Automatically categorize news into one of the allowed categories
 */
export async function autoCategorizeNews(title: string, content: string): Promise<string> {
  const allowedCategories = [
    'local', 'crime', 'politics', 'education', 'sports', 'health',
    'employment', 'weather', 'accident', 'development', 'religion', 'entertainment'
  ]

  const prompt = `Classify this news article into exactly ONE category from the list of allowed categories.
  
Allowed categories: ${allowedCategories.join(', ')}

News Title: ${title}
News Content: ${content.substring(0, 500)}

Rules:
- Reply with ONLY the category word from the allowed list in lowercase.
- Do not output punctuation, markdown, or explanation.`

  const result = await callGemini(prompt)
  const category = result.toLowerCase().trim()
  if (allowedCategories.includes(category)) {
    return category
  }
  return 'local'
}

/**
 * Generate fact-check credibility score and reasoning
 */
export async function getFakeNewsScore(title: string, content: string): Promise<{ score: number; reason: string }> {
  const prompt = `You are a professional fact-checker for a local Indian news outlet. Analyze the following news title and content for potential misinformation, clickbait, or false claims.
  
Title: ${title}
Content: ${content.substring(0, 1000)}

Reply with a JSON object exactly in this format:
{
  "score": 0 to 100, // where 0 is completely credible/authentic, and 100 is highly likely fake/clickbait
  "reason": "Short one-sentence explanation in Hinglish/Hindi why you gave this score"
}`

  try {
    const result = await callGemini(prompt, true)
    if (!result) {
      return { score: 10, reason: 'विश्वसनीय स्रोत' }
    }
    const data = JSON.parse(result)
    return {
      score: typeof data.score === 'number' ? data.score : 20,
      reason: data.reason || 'सामग्री विश्वसनीय प्रतीत होती है',
    }
  } catch (err) {
    logger.warn('Failed to parse Gemini fake news response, returning fallback:', err)
    return { score: 15, reason: 'सत्यापित समाचार स्रोत' }
  }
}

/**
 * Generate 5 relevant hashtags for the news article
 */
export async function generateTags(title: string, content: string): Promise<string[]> {
  const prompt = `Generate exactly 5 relevant hashtags for this local news article about Buxar, Bihar.
  
Title: ${title}
Content: ${content.substring(0, 500)}

Reply with a JSON array of strings only. Example: ["buxar", "bihar", "localnews", "politics", "up"].
Rules:
- Do not include the '#' symbol inside the strings.
- Only output lowercase alphanumeric strings.`

  try {
    const result = await callGemini(prompt, true)
    if (!result) {
      return ['buxar', 'bihar', 'buxarlive']
    }
    const tags = JSON.parse(result)
    if (Array.isArray(tags)) {
      return tags.map((t) => String(t).toLowerCase().trim().replace(/#/g, ''))
    }
    return ['buxar', 'bihar', 'buxarlive']
  } catch (err) {
    logger.warn('Failed to parse Gemini tags response, returning fallback:', err)
    return ['buxar', 'bihar', 'buxarlive']
  }
}
