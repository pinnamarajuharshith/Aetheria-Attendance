const fs = require('fs');
const lines = fs.readFileSync('server.js', 'utf8').split('\n');

const replacement = `    if (single) {
      return res.json({ data: filteredData.length > 0 ? filteredData[0] : null, error: null });
    }

    res.json({ data: filteredData, error: null });

  } catch (error) {
    console.error('Query Error:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// --- DIGITAL TWIN API MOCKS ---
app.get('/api/ollama/tags', async (req, res) => {
  try {
    const response = await fetch('http://127.0.0.1:11434/api/tags');
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.json({ models: [{ name: 'harshith-twin (Offline Mode)' }] });
  }
});

app.get('/api/ceo-twin/chats', async (req, res) => {
  const { userId } = req.query;
  try {
    const { rows } = await pool.query('SELECT * FROM ai_chats WHERE user_id = $1 ORDER BY date DESC', [userId]);
    const chats = rows.map(r => ({ ...r, messages: JSON.parse(r.messages || '[]') }));
    res.json(chats);
  } catch (err) {
    console.error(err);
    res.json([]);
  }
});

app.post('/api/ceo-twin/chats', async (req, res) => {
  const { userId, title, messages, chatId } = req.body;
  try {
    if (chatId) {
      await pool.query('UPDATE ai_chats SET messages = $1, title = COALESCE($2, title) WHERE id = $3', [JSON.stringify(messages), title || null, chatId]);
      const { rows } = await pool.query('SELECT * FROM ai_chats WHERE id = $1', [chatId]);
      if (rows.length > 0) return res.json({ ...rows[0], messages: JSON.parse(rows[0].messages || '[]') });
    }
    const newId = Date.now().toString();
    const dateStr = new Date().toISOString();
    await pool.query('INSERT INTO ai_chats (id, user_id, title, messages, date) VALUES ($1, $2, $3, $4, $5)', [newId, userId, title || 'New Chat', JSON.stringify(messages), dateStr]);
    res.json({ id: newId, userId, title: title || 'New Chat', messages, date: dateStr });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/ceo-twin/dashboard', (req, res) => {
  res.json({
    timeline: [
      { time: '09:00', desc: 'Analyzed Q3 Attendance Patterns', color: '#10B981', iconString: 'Brain' },
      { time: '11:15', desc: 'Flagged anomalies in Travel Claims', color: '#EF4444', iconString: 'AlertTriangle' }
    ],
    behavioralPatterns: [
      { category: 'Management', trait: 'Approval Speed', value: 92, description: 'Quickly processes standard requests.' },
      { category: 'Risk', trait: 'Anomaly Detection', value: 85, description: 'Accurate flagging of irregular attendance.' }
    ],
    memoryNodes: [
      { id: '1', x: 50, y: 50, r: 10, label: 'Core', color: '#7C3AED', weight: 1 },
      { id: '2', x: 30, y: 30, r: 6, label: 'Payroll', color: '#10B981', weight: 0.8 },
      { id: '3', x: 70, y: 30, r: 6, label: 'Leaves', color: '#3B82F6', weight: 0.7 }
    ],
    memoryEdges: [
      { from: '1', to: '2' },
      { from: '1', to: '3' }
    ]
  });
});`;

// Remove lines 940 to 946 (0-indexed 939 to 945)
// Wait, to be safe, I'll find the line index of `if (single) {` and `app.post('/api/ceo-twin/query', async (req, res) => {`
const startIndex = lines.findIndex(l => l.includes('if (single) {'));
const endIndex = lines.findIndex(l => l.includes("app.post('/api/ceo-twin/query', async (req, res) => {"));

if (startIndex !== -1 && endIndex !== -1) {
  const before = lines.slice(0, startIndex);
  const after = lines.slice(endIndex);
  const newContent = [...before, replacement, ...after].join('\n');
  fs.writeFileSync('server.js', newContent);
  console.log('Successfully patched server.js!');
} else {
  console.error('Could not find markers', startIndex, endIndex);
}
