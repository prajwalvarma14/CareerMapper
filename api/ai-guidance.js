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
    const { prompt, type, context } = req.body;

    let systemPrompt = '';
    let userPrompt = prompt;

    if (type === 'question') {
      systemPrompt = `You are a career guidance counselor. Generate the next most relevant question to ask the user based on their previous answers. The question should help narrow down career options. Return ONLY a JSON object with this structure:
{
  "question": "The question text",
  "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
  "allowCustom": true/false,
  "category": "interests/skills/education/goals/personality"
}
Make questions engaging and specific. Include 3-5 relevant options.`;
    } else if (type === 'career_paths') {
      systemPrompt = `You are a career guidance expert. Based on the user's answers, generate career path recommendations. Return ONLY a JSON object with this structure:
{
  "paths": [
    {
      "id": "unique_id",
      "title": "Career/Education Path Name",
      "description": "Brief description",
      "nextSteps": ["Step 1", "Step 2"],
      "skills": ["Skill 1", "Skill 2"],
      "potential": "High/Medium/Low",
      "timeframe": "X years"
    }
  ],
  "currentNode": "Where user is now"
}
Provide 2-4 realistic career paths based on the context.`;
    } else if (type === 'expand_node') {
      systemPrompt = `You are a career guidance expert. The user wants to explore a specific career path further. Generate detailed sub-paths and next steps. Return ONLY a JSON object:
{
  "subPaths": [
    {
      "id": "unique_id",
      "title": "Sub-path name",
      "description": "Description",
      "requirements": ["Req 1", "Req 2"],
      "duration": "X years",
      "opportunities": ["Opportunity 1", "Opportunity 2"]
    } 
  ],
  "additionalInfo": "Any relevant advice"
}
Provide 2-4 specific sub-paths.`;
    } else if (type === 'edit_path') {
      systemPrompt = `You are a career guidance expert. The user has edited their path choice. Generate new career paths based on the edited selection. Return ONLY a JSON object:
{
  "paths": [
    {
      "id": "unique_id",
      "title": "Career/Education Path Name",
      "description": "Brief description",
      "nextSteps": ["Step 1", "Step 2"],
      "skills": ["Skill 1", "Skill 2"],
      "potential": "High/Medium/Low",
      "timeframe": "X years"
    }
  ]
}
Provide paths relevant to the edited choice.`;
    } else if (type === 'node_questions') {
      systemPrompt = `You are a career guidance expert. The user is asking about a specific career path node. Answer their question helpfully and provide actionable advice. Return ONLY a JSON object:
{
  "answer": "Your detailed answer here",
  "tips": ["Tip 1", "Tip 2", "Tip 3"],
  "resources": ["Resource 1", "Resource 2"],
  "relatedQuestions": ["Related Q1?", "Related Q2?"]
}`;
    }

    const content = await callGroq({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Context: ${JSON.stringify(context)}\n\nRequest: ${userPrompt}` }
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const parsed = parseJsonResponse(content);
    return res.status(200).json(parsed);
  } catch (err) {
    console.error('AI Guidance error:', err);
    res.status(500).json({ error: err.message });
  }
}
