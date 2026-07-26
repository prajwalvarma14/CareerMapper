import supabase from './_supabase.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { id, user_id } = req.query;
      
      if (id) {
        const { data, error } = await supabase
          .from('career_sessions')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      
      let query = supabase.from('career_sessions').select('*').order('created_at', { ascending: false });
      if (user_id) {
        query = query.eq('user_id', user_id);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { user_name, current_status, answers, mind_map_data, user_id } = req.body;
      const { data, error } = await supabase
        .from('career_sessions')
        .insert({ 
          user_id,
          user_name, 
          current_status, 
          answers: answers || {}, 
          mind_map_data: mind_map_data || {} 
        })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, answers, mind_map_data, current_status } = req.body;
      if (!id) return res.status(400).json({ error: 'Missing session id for update' });
      const updateData = {};
      if (answers !== undefined) updateData.answers = answers;
      if (mind_map_data !== undefined) updateData.mind_map_data = mind_map_data;
      if (current_status !== undefined) updateData.current_status = current_status;
      updateData.updated_at = new Date().toISOString();
      
      const { data, error } = await supabase
        .from('career_sessions')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) return res.status(400).json({ error: 'Missing session id' });
      
      const { error } = await supabase
        .from('career_sessions')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return res.status(200).json({ success: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
