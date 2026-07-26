import { callGroq, parseJsonResponse } from './_groq.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { answers, userName, currentStatus } = req.body;

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'At least one answer is required to build a profile.' });
    }

    const systemPrompt = `You are Career Compass AI, an expert psychologist and career analyst with deep insight into personality assessment. Based on the user's answers to career guidance questions, build a comprehensive personal profile.

Your Analysis Approach:
- Read each answer carefully and identify patterns across responses
- Look for underlying motivations, not just surface-level preferences
- Connect dots between seemingly unrelated answers to find deeper traits
- Be specific to THIS person — reference their actual answers in your analysis
- Consider their current life stage (${currentStatus || 'unknown'}) when assessing traits
- Identify both strengths AND growth areas with honesty and compassion

Return ONLY a JSON object with this exact structure:
{
  "personality": {
    "type": "A creative, memorable personality type label (e.g. 'The Visionary Strategist', 'The Empathetic Builder')",
    "traits": ["trait1", "trait2", "trait3", "trait4", "trait5"],
    "workStyle": "How they prefer to work, based on their actual answers",
    "decisionMaking": "How they tend to make decisions, inferred from their responses"
  },
  "interests": {
    "primary": ["Top interest area 1", "Top interest area 2"],
    "secondary": ["Secondary interest 1", "Secondary interest 2"],
    "activities": ["Specific activity they'd enjoy 1", "Activity 2"]
  },
  "strengths": {
    "core": ["Core strength 1", "Core strength 2", "Core strength 3"],
    "soft_skills": ["Soft skill 1", "Soft skill 2"],
    "hard_skills": ["Technical/hard skill they likely have or could develop 1", "Skill 2"]
  },
  "values": {
    "career_values": ["What matters most in career 1", "Value 2"],
    "life_priorities": ["Life priority 1", "Priority 2"],
    "motivators": ["What drives them 1", "Motivator 2"]
  },
  "environment": {
    "preferred_setting": "Their ideal work environment",
    "team_preference": "Solo / Small team / Large team",
    "pace": "Fast-paced / Moderate / Relaxed"
  },
  "growth": {
    "areas_to_develop": ["Specific area 1", "Area 2"],
    "learning_style": "How they best learn, inferred from their personality",
    "potential_challenges": ["Challenge they might face 1", "Challenge 2"]
  },
  "summary": "A 2-3 sentence overall personality and career summary that feels personal and insightful"
}

Be insightful and specific based on their actual answers. Every field should reflect something real about this person — never be generic.`;

    const answersText = answers.map((a, i) => `Q${i + 1}: ${a.question}\nA${i + 1}: ${a.answer}`).join('\n\n');

    const userPrompt = `User: ${userName || 'Anonymous'}
Current Status: ${currentStatus || 'Not specified'}

Here are their answers to career guidance questions:

${answersText}

Analyze these answers deeply and build a detailed, personalized profile. Reference specific answers in your analysis.`;

    const content = await callGroq({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.6,
      max_tokens: 2000,
    });

    const parsed = parseJsonResponse(content);
    return res.status(200).json(parsed);
  } catch (err) {
    console.error('User Profile error:', err);
    res.status(500).json({ error: err.message });
  }
}
