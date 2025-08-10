const express = require('express');
const bodyParser = require('body-parser');
const OpenAI = require('openai');

const app = express();
app.use(bodyParser.json());
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/api/review', async (req, res) => {
  const { filename, code, type } = req.body;
  const systemPrompt = `Anda adalah asisten AI Android. Review kode dan jika perlu berikan patch langsung.`;
  const userPrompt = `File: ${filename}\nType: ${type}\nCode:\n${code}`;
  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_tokens: 1500
    });
    const content = completion.choices?.[0]?.message?.content || '';
    const patchMatch = content.match(/```patch[\s\S]*?```/);
    res.json({ review: content, patch: patchMatch ? patchMatch[0].replace(/```patch|```/g, '').trim() : null });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));
