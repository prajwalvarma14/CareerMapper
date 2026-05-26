import handler from './api/ai-guidance.js';

const req = {
  method: 'POST',
  body: {
    type: 'career_paths',
    prompt: 'Generate career path recommendations',
    context: {
      userName: 'Test',
      currentStatus: 'Student',
      answers: [],
    },
  }
};

const res = {
  setHeader: () => {},
  status: (code) => {
    return {
      json: (data) => {
        console.log('Status:', code);
        console.log('Data:', JSON.stringify(data, null, 2));
      },
      end: () => console.log('Ended with status', code)
    }
  },
  json: (data) => console.log('Data:', JSON.stringify(data, null, 2))
};

handler(req, res).catch(console.error);
