declare namespace Deno {
  const env: {
    get(name: string): string | undefined;
  };
  function serve(handler: (request: Request) => Response | Promise<Response>): void;
}

const adminCorsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...adminCorsHeaders, 'Content-Type': 'application/json' },
  });
}

async function supabaseRequest(path: string, init: RequestInit = {}) {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) throw new Error('Supabase server secrets are not configured.');

  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...init.headers,
    },
  });
}

async function checkRateLimit(request: Request, bucket: string, limit: number, windowSeconds: number) {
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
  if (request.method === 'OPTIONS') return new Response('ok', { headers: adminCorsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  const configuredPassword = Deno.env.get('BREDUCK_ADMIN_PASSWORD');
  if (!configuredPassword) return jsonResponse({ error: 'Admin service is not configured.' }, 503);

  try {
    const body = await request.json();
    const bucket = body.action === 'verify' ? 'admin-login' : 'admin-action';
    const allowed = await checkRateLimit(
      request,
      bucket,
      body.action === 'verify' ? 8 : 60,
      body.action === 'verify' ? 900 : 60,
    );
    if (!allowed) return jsonResponse({ error: 'Too many requests. Wait and try again.' }, 429);

    if (typeof body.password !== 'string' || body.password !== configuredPassword) {
      return jsonResponse({ error: 'Incorrect admin password.' }, 401);
    }

    if (body.action === 'verify') return jsonResponse({ ok: true });

    if (body.action === 'broadcast') {
      if (typeof body.message !== 'string' || !body.message.trim() || body.message.length > 300) {
        return jsonResponse({ error: 'Announcement must be between 1 and 300 characters.' }, 400);
      }
      const response = await supabaseRequest('bd_announcements', {
        method: 'POST',
        body: JSON.stringify({ message: body.message.trim() }),
      });
      if (!response.ok) return jsonResponse({ error: await response.text() }, response.status);
      return jsonResponse({ ok: true });
    }

    if (body.action === 'theme-update') {
      if (body.theme !== 'default' && body.theme !== 'birthday' && body.theme !== 'christmas') {
        return jsonResponse({ error: 'Theme must be default, birthday, or christmas.' }, 400);
      }
      const response = await supabaseRequest('site_theme_settings?id=eq.1', {
        method: 'PATCH',
        body: JSON.stringify({ theme: body.theme }),
      });
      if (!response.ok) return jsonResponse({ error: await response.text() }, response.status);
      const rows = await response.json();
      if (!Array.isArray(rows) || rows[0]?.theme !== body.theme) {
        return jsonResponse({ error: 'The global theme setting was not updated.' }, 500);
      }
      return jsonResponse({ ok: true, theme: body.theme });
    }

    if (body.action === 'delete-message') {
      const id = Number(body.id);
      if (!Number.isSafeInteger(id) || id < 1) return jsonResponse({ error: 'Invalid message id.' }, 400);
      const response = await supabaseRequest(`anon_messages?id=eq.${id}`, { method: 'DELETE' });
      if (!response.ok) return jsonResponse({ error: await response.text() }, response.status);
      return jsonResponse({ ok: true });
    }

    if (body.action === 'history-list') {
      const response = await supabaseRequest('bd_chat_logs?select=session_id,user_name,created_at,bot_id&order=created_at.desc&limit=500');
      if (!response.ok) return jsonResponse({ error: await response.text() }, response.status);
      return jsonResponse(await response.json());
    }

    if (body.action === 'history-session' && typeof body.session_id === 'string') {
      const response = await supabaseRequest(
        `bd_chat_logs?session_id=eq.${encodeURIComponent(body.session_id)}&order=created_at.asc&limit=500`,
      );
      if (!response.ok) return jsonResponse({ error: await response.text() }, response.status);
      return jsonResponse(await response.json());
    }

    return jsonResponse({ error: 'Unsupported admin action.' }, 400);
  } catch (error) {
    console.error('Admin action failed:', error);
    return jsonResponse({ error: 'Admin request failed.' }, 500);
  }
});
