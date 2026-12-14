const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const models = [
  'openai/gpt-oss-20b',
  'openai/gpt-oss-120b',
];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function loadMemory(sessionId: unknown, userName: unknown, botId: unknown) {
  if (
    typeof sessionId !== 'string'
    || !/^(sess_|sp_)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId)
    || typeof userName !== 'string'
    || userName.length > 30
  ) return jsonResponse({ error: 'Invalid memory request.' }, 400);

  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) return jsonResponse({ error: 'Memory service is not configured.' }, 503);

  const query = new URLSearchParams({
    select: 'user_name,user_message,bot_reply,created_at',
    session_id: `eq.${sessionId}`,
    user_name: `eq.${userName}`,
    order: 'created_at.desc',
    limit: '30',
  });
  if (botId === 'shrimpy') query.set('bot_id', 'eq.shrimpy');

  const response = await fetch(`${url}/rest/v1/bd_chat_logs?${query}`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  });
  if (!response.ok) return jsonResponse({ error: 'Could not load chat memory.' }, response.status);
  return jsonResponse(await response.json());
}

async function saveChatLog(body: Record<string, unknown>) {
  const { session_id: sessionId, user_name: userName, user_message: userMessage, bot_reply: botReply, bot_id: botId } = body;
  if (
    typeof sessionId !== 'string'
    || !/^(sess_|sp_)[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId)
    || typeof userName !== 'string'
    || userName.length > 30
    || typeof userMessage !== 'string'
    || userMessage.length > 20_000
    || typeof botReply !== 'string'
    || botReply.length > 20_000
    || !['breducky', 'shrimpy'].includes(String(botId))
  ) return jsonResponse({ error: 'Invalid chat log.' }, 400);

  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) return jsonResponse({ error: 'Chat logging is not configured.' }, 503);

  const response = await fetch(`${url}/rest/v1/bd_chat_logs`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({
      session_id: sessionId,
      user_name: userName,
      user_message: userMessage,
      bot_reply: botReply,
      bot_id: botId,
      created_at: new Date().toISOString(),
    }),
  });
  if (!response.ok) {
    console.error('Chat log insert failed:', await response.text());
    return jsonResponse({ error: 'Could not save chat history.' }, response.status);
  }
  return jsonResponse({ ok: true });
}

async function consumeEdgeRequestLimit(request: Request, bucket: string, limit: number, windowSeconds: number) {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) throw new Error('Supabase server secrets are not configured.');

  const address = request.headers.get('x-forwarded-for')?.split(',')[0].trim()
    || request.headers.get('x-real-ip')
    || 'unknown';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(address));
  const keyHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  const response = await fetch(`${url}/rest/v1/rpc/consume_edge_request_limit`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      p_bucket: bucket,
      p_key_hash: keyHash,
      p_max_requests: limit,
      p_window_seconds: windowSeconds,
    }),
  });
  if (!response.ok) throw new Error('Rate-limit service failed.');
  return response.json();
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  try {
    if (request.headers.get('content-type')?.includes('application/json')) {
      const body = await request.json();
      if (body.action === 'memory') {
        if (!await consumeEdgeRequestLimit(request, 'ai', 60, 60)) {
          return jsonResponse({ error: 'Too many requests. Please wait a minute and try again.' }, 429);
        }
        return await loadMemory(body.session_id, body.user_name, body.bot_id);
      }
      if (body.action === 'log') {
        if (!await consumeEdgeRequestLimit(request, 'ai-log', 30, 60)) {
          return jsonResponse({ error: 'Too many requests. Please wait a minute and try again.' }, 429);
        }
        return await saveChatLog(body);
      }
      if (body.action !== 'chat') return jsonResponse({ error: 'Invalid AI request.' }, 400);
      if (!await consumeEdgeRequestLimit(request, 'ai', 30, 60)) {
        return jsonResponse({ error: 'Too many requests. Please wait a minute and try again.' }, 429);
      }
      return await chatCompletion(body);
    }

    if (request.headers.get('content-type')?.includes('multipart/form-data')) {
      if (!await consumeEdgeRequestLimit(request, 'ai', 30, 60)) {
        return jsonResponse({ error: 'Too many requests. Please wait a minute and try again.' }, 429);
      }
      const apiKey = Deno.env.get('GROQ_API_KEY');
      if (!apiKey) return jsonResponse({ error: 'AI service is not configured.' }, 503);
      const form = await request.formData();
      const file = form.get('file');
      if (!(file instanceof File) || file.size === 0 || file.size > 15_000_000) {
        return jsonResponse({ error: 'Provide an audio file smaller than 15 MB.' }, 400);
      }

      const groqForm = new FormData();
      groqForm.append('file', file, file.name || 'audio.webm');
      groqForm.append('model', 'whisper-large-v3');
      const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: groqForm,
      });
      return new Response(await response.text(), {
        status: response.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return jsonResponse({ error: 'Unsupported request content type.' }, 415);
  } catch (error) {
    console.error('AI proxy request failed:', error);
    return jsonResponse({ error: 'AI request failed.' }, 500);
  }
});

async function chatCompletion(body: Record<string, unknown>) {
  const apiKey = Deno.env.get('GROQ_API_KEY');
  if (!apiKey) return jsonResponse({ error: 'AI service is not configured.' }, 503);
  if (!Array.isArray(body.messages) || body.messages.length > 30) {
    return jsonResponse({ error: 'Invalid chat request.' }, 400);
  }

  const messages = body.messages.filter((message: unknown) =>
    typeof message === 'object'
    && message !== null
    && ['system', 'user', 'assistant'].includes((message as { role?: string }).role || '')
    && typeof (message as { content?: unknown }).content === 'string'
    && (message as { content: string }).content.length <= 20_000
  );
  if (messages.length !== body.messages.length || !messages.length) {
    return jsonResponse({ error: 'Chat messages are invalid or too long.' }, 400);
  }

  const maxTokens = Math.max(1, Math.min(Number(body.max_tokens) || 700, 1000));
  const temperature = Math.max(0, Math.min(Number(body.temperature) || 0.9, 1));
  let lastStatus = 503;
  let lastError = 'No model is available.';

  for (const model of models) {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        max_completion_tokens: maxTokens,
        temperature,
        reasoning_effort: 'low',
        include_reasoning: false,
      }),
    });
    if (response.ok) return new Response(await response.text(), {
      status: response.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

    lastStatus = response.status;
    lastError = await response.text();
    const modelUnavailable = /"code"\s*:\s*"(?:model_decommissioned|model_not_found|model_not_available)"/i.test(lastError);
    if (![404, 429, 503].includes(response.status) && !modelUnavailable) break;
  }

  return jsonResponse({ error: lastError }, lastStatus);
}
