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
    const { userProfile, careerNodes, answers, userName, currentStatus } = req.body;

    // Input validation
    const safeCareerNodes = Array.isArray(careerNodes) ? careerNodes : [];
    const safeAnswers = Array.isArray(answers) ? answers : [];

    if (safeCareerNodes.length === 0) {
      return res.status(400).json({ error: 'No career nodes available to recommend from.' });
    }

    const systemPrompt = `You are Career Compass AI, an expert career guidance counselor. You have a user's personal profile data and a set of career path nodes displayed on a mind map. Your job is to analyze the user's personality, interests, strengths, values, and preferences and determine which career path(s) on the mind map are the BEST FIT for this specific person.

Consider these factors in your analysis:
- How well the path aligns with their core strengths and interests
- Whether the timeframe is realistic given their current status (${currentStatus || 'unknown'})
- Their risk tolerance and values (stability vs growth vs creativity)
- Their preferred work environment and pace
- Long-term career satisfaction, not just immediate fit

Return ONLY a JSON object with this exact structure:
{
  "recommendedIds": ["id1", "id2"],
  "primaryRecommendation": "id_of_the_single_best_path",
  "reasoning": "A brief 2-3 sentence explanation of why this path is the best fit for this person based on their profile. Be specific — reference actual traits.",
  "fitScore": 85,
  "matchedTraits": ["trait1", "trait2", "trait3"]
}

Rules:
- "recommendedIds" should contain 1-3 node IDs that are the best matches. Include the full chain from root to the recommended leaf node.
- "primaryRecommendation" is the single best career path node ID. It MUST NOT be the root node (id: 'root' or starting point).
- "fitScore" is 0-100 representing how well this path matches the user. Be honest — don't always give 85+.
- "matchedTraits" are the specific user traits/interests that align with this recommendation.
- Only recommend paths that genuinely match the user's profile. Don't recommend all paths.
- The IDs MUST exactly match the node IDs provided in the career nodes list.`;

    const nodesDescription = safeCareerNodes.map(n => ({
      id: n.id,
      title: n.title,
      description: n.description,
      potential: n.potential,
      timeframe: n.timeframe,
      skills: n.skills,
      parentId: n.parentId,
    }));

    const userPrompt = `User: ${userName || 'Anonymous'}
Current Status: ${currentStatus || 'Not specified'}

USER PROFILE DATA:
${JSON.stringify(userProfile || {}, null, 2)}

USER'S ANSWERS:
${safeAnswers.map((a, i) => `Q${i+1}: ${a.question} → A: ${a.answer}`).join('\n')}

AVAILABLE CAREER PATH NODES ON MIND MAP:
${JSON.stringify(nodesDescription, null, 2)}

Based on this user's profile and the available career paths, which path(s) should be highlighted as the optimal recommendation? Remember to include all node IDs in the chain from root to the recommended node.`;

    const content = await callGroq({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.4,
      max_tokens: 1000,
    });

    const parsed = parseJsonResponse(content);

    // Calculate an accurate, data-driven fit score instead of relying entirely on the LLM's arbitrary number
    if (parsed.primaryRecommendation) {
      const recNode = safeCareerNodes.find(n => n.id === parsed.primaryRecommendation);
      if (recNode && userProfile) {
        let exactMatches = 0;
        let totalChecks = 0;

        // Flatten user attributes to check against
        const userAttributes = [
          ...(userProfile.strengths?.core || []),
          ...(userProfile.strengths?.soft_skills || []),
          ...(userProfile.strengths?.hard_skills || []),
          ...(userProfile.interests?.primary || []),
          ...(userProfile.interests?.activities || []),
          ...(userProfile.values?.career_values || []),
          ...(userProfile.personality?.traits || [])
        ].filter(Boolean).map(s => s.toLowerCase());

        const actualMatches = new Set();

        // Check node skills against user attributes
        if (recNode.skills && recNode.skills.length > 0) {
          recNode.skills.forEach(skill => {
            totalChecks++;
            const skillLower = skill.toLowerCase();
            const isMatch = userAttributes.some(attr => {
              // Check if words overlap
              const attrWords = attr.split(' ');
              const skillWords = skillLower.split(' ');
              return attrWords.some(aw => skillWords.includes(aw)) || attr.includes(skillLower) || skillLower.includes(attr);
            });

            if (isMatch) {
              exactMatches++;
              actualMatches.add(skill);
            }
          });
        }
        
        // Also check if node title or description matches any user attributes
        const nodeText = `${recNode.title} ${recNode.description}`.toLowerCase();
        userAttributes.forEach(attr => {
          if (attr.length > 3 && nodeText.includes(attr)) {
            actualMatches.add(attr);
            exactMatches += 0.5; // weight description matches a bit less
          }
        });

        // The LLM already determined this is the *best* match, so we provide a strong baseline
        // Baseline 68%, plus up to 30% based on exact keyword matches
        const matchRatio = totalChecks > 0 ? Math.min(1, exactMatches / Math.max(2, totalChecks)) : (actualMatches.size > 0 ? 0.8 : 0.5);
        const calculatedScore = Math.round(68 + (matchRatio * 30));
        
        parsed.fitScore = Math.min(99, calculatedScore);
        
        // Update matched traits to reflect exact data-driven matches if any were found
        if (actualMatches.size > 0) {
            // Combine LLM matched traits with our exact matches, preferring our exact matches
            const combinedMatches = Array.from(new Set([...Array.from(actualMatches), ...(parsed.matchedTraits || [])]));
            parsed.matchedTraits = combinedMatches.slice(0, 5); // keep top 5
        }
      }
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Recommend Path error:', err);
    res.status(500).json({ error: err.message });
  }
}
