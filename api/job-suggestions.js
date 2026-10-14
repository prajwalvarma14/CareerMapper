import { callGroq, parseJsonResponse } from './_groq.js';
import { createClient } from '@supabase/supabase-js';

// Nexora's own Supabase (job_markets table lives here)
const jobMarketSupabaseUrl = process.env.VITE_JOBMARKET_SUPABASE_URL || 'https://gnnitedcasxvuxkzjhmn.supabase.co';
const jobMarketSupabaseKey = process.env.VITE_JOBMARKET_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdubml0ZWRjYXN4dnV4a3pqaG1uIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxOTA3NzAsImV4cCI6MjA5NDc2Njc3MH0.TZImjIYnJlVg_2mwdqCWtdNdqzmHiSWs5sPpUcm0Ol8';

const jobMarketSupabase = createClient(jobMarketSupabaseUrl, jobMarketSupabaseKey);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { session_data } = req.body || {};

    if (!session_data) {
      return res.status(400).json({ error: 'session_data is required. Please select a Career Mapper session first.' });
    }

    // Session data is sent directly from the client (where auth/RLS works)
    const session = session_data;

    // 2. Fetch available jobs from Nexora's Supabase (limit to 30 to stay under token limits)
    const { data: jobs, error: jobsError } = await jobMarketSupabase
      .from('job_markets')
      .select('id, title, company, location, type, salary, tags, rating, remote, source_name, job_link')
      .order('created_at', { ascending: false })
      .limit(30);

    if (jobsError) {
      return res.status(500).json({ error: 'Failed to fetch jobs: ' + jobsError.message });
    }

    if (!jobs || jobs.length === 0) {
      return res.status(200).json({
        suggestions: [],
        message: 'No jobs are currently available in Nexora to match against.',
      });
    }

    // 3. Build COMPACT summaries to stay under token limits
    const sessionAnswers = session.answers ? Object.values(session.answers) : [];
    const answersCompact = sessionAnswers.length > 0
      ? sessionAnswers.map(a => `${a.question}: ${a.answer}`).join('; ')
      : 'No answers recorded';

    // Extract career path titles and skills only
    const pathsCompact = (session.mind_map_data?.nodes || [])
      .map(n => `${n.title}${n.skills ? ' [' + n.skills.join(',') + ']' : ''}`)
      .join('; ') || 'No paths explored';

    const sessionCompact = `Name: ${session.user_name || 'Unknown'}. Status: ${session.current_status || 'Unknown'}. Answers: ${answersCompact}. Career paths: ${pathsCompact}`;

    // Compact job list: just id, title, company, tags
    const jobsCompact = jobs.map(j =>
      `[${j.id}] ${j.title} @ ${j.company} | ${(j.tags || []).join(',')} | ${j.type || ''} | ${j.location || ''}`
    ).join('\n');

    const systemPrompt = `You are Career Compass AI, an expert career advisor. Match the user's profile, skills, interests, and career stage to the most suitable jobs from the available listings.

Matching criteria (in order of importance):
1. Skills alignment — do the job tags/title match the user's explored career paths and skills?
2. Career stage fit — is this job appropriate for their experience level (${session.current_status || 'unknown'})?
3. Interest alignment — does the role match their stated interests and values?
4. Growth potential — does this job offer learning opportunities in their areas of interest?

Return ONLY valid JSON:
{"suggestions":[{"job_id":"id","title":"Title","company":"Company","match_score":85,"reason":"Specific reason why this job matches their profile"}],"summary":"2-sentence personalized profile overview","tips":["Actionable tip 1","Tip 2","Tip 3"]}

Rules:
- 3-6 suggestions maximum, sorted by match_score (highest first)
- match_score range: 50-99 (be honest, not everything is a 90+)
- Reasons must be specific — reference the user's actual answers/paths, not generic statements
- Tips should be actionable and relevant to their job search`;

    const userPrompt = `PROFILE: ${sessionCompact}

JOBS (${jobs.length}):
${jobsCompact}

Match the best jobs for this user.`;

    const content = await callGroq({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      model: 'llama-3.1-8b-instant',
      temperature: 0.5,
      max_tokens: 1500,
    });

    const parsed = parseJsonResponse(content);

    // Enrich suggestions with full job data (links, etc.)
    if (parsed.suggestions) {
      parsed.suggestions = parsed.suggestions.map(s => {
        const fullJob = jobs.find(j => String(j.id) === String(s.job_id));
        return {
          ...s,
          location: fullJob?.location,
          type: fullJob?.type,
          salary: fullJob?.salary,
          tags: fullJob?.tags || [],
          remote: fullJob?.remote,
          job_link: fullJob?.job_link,
          source_name: fullJob?.source_name,
          rating: fullJob?.rating,
        };
      });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error('Job suggestions error:', err);
    return res.status(500).json({ error: err.message || 'An error occurred while generating suggestions' });
  }
}
