// Public browser configuration only. Keep private keys in Supabase Edge Function secrets.
window.BREDUCK_CONFIG = {
  SUPABASE_URL : 'https://fnkqhzlqyywxqbeqgqfn.supabase.co',
  SUPABASE_KEY : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZua3FoemxxeXl3eHFiZXFncWZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyMjY3MjYsImV4cCI6MjExMjgwMjcyNn0.YOOhdjKxegOIRIp7kmrcPs8LZGWrtRf0pGep0wifnVg',
};

window.breduckApi = async function(action, payload, adminPassword) {
  const config = window.BREDUCK_CONFIG;
  const headers = {
    apikey: config.SUPABASE_KEY,
    Authorization: 'Bearer ' + config.SUPABASE_KEY,
    'Content-Type': 'application/json'
  };
  let endpoint = config.SUPABASE_URL + '/functions/v1/ai-proxy';
  let method = 'POST';
  let body;

  if (action === 'site-theme-read') {
    endpoint = config.SUPABASE_URL + '/rest/v1/site_theme_settings?id=eq.1&select=theme';
    method = 'GET';
    delete headers['Content-Type'];
  } else if (action === 'chat-completion') {
    body = JSON.stringify(Object.assign({}, payload || {}, { action: 'chat' }));
  } else if (action === 'chat-memory') {
    body = JSON.stringify({
      action: 'memory',
      session_id: payload.sessionId,
      user_name: payload.userName,
      bot_id: payload.botId
    });
  } else if (action === 'chat-log') {
    body = JSON.stringify(Object.assign({}, payload || {}, { action: 'log' }));
  } else if (action === 'audio-transcription') {
    delete headers['Content-Type'];
    body = payload;
  } else if (action === 'send-anonymous') {
    endpoint = config.SUPABASE_URL + '/rest/v1/rpc/submit_anon_message';
    body = JSON.stringify({
      p_message: payload.message,
      p_visitor_id: payload.visitorId
    });
  } else if (action === 'secret-replies-read') {
    endpoint = config.SUPABASE_URL + '/rest/v1/secret_replies?select=id,message,created_at&order=created_at.desc&limit=50';
    method = 'GET';
    delete headers['Content-Type'];
  } else if (action === 'secret-reply-submit') {
    endpoint = config.SUPABASE_URL + '/rest/v1/rpc/submit_secret_reply';
    body = JSON.stringify({
      p_message: payload.message,
      p_visitor_id: payload.visitorId
    });
  } else if (action === 'like-message') {
    endpoint = config.SUPABASE_URL + '/rest/v1/rpc/set_anon_message_like';
    body = JSON.stringify({
      p_message_id: String(payload.messageId),
      p_visitor_id: payload.visitorId,
      p_liked: payload.liked
    });
  } else {
    endpoint = config.SUPABASE_URL + '/functions/v1/admin-actions';
    const adminActions = {
      'admin-login': { action: 'verify', password: payload.password },
      'admin-broadcast': { action: 'broadcast', message: payload.message, password: adminPassword },
      'admin-theme-update': { action: 'theme-update', theme: payload.theme, password: adminPassword },
      'admin-delete-message': { action: 'delete-message', id: payload.messageId, password: adminPassword },
      'admin-history-list': { action: 'history-list', password: adminPassword },
      'admin-history-detail': { action: 'history-session', session_id: payload.sessionId, password: adminPassword }
    };
    if (!adminActions[action]) return { error: { message: 'Unknown request.' } };
    if (action !== 'admin-login' && !adminPassword) {
      return { error: { message: 'Admin login is required.' } };
    }
    body = JSON.stringify(adminActions[action]);
  }

  const response = await fetch(endpoint, {
    method,
    headers,
    body,
    cache: action === 'site-theme-read' || action === 'secret-replies-read' ? 'no-store' : 'default',
  });
  const text = await response.text();
  let result;
  try {
    result = text ? JSON.parse(text) : {};
  } catch {
    result = { error: { message: 'The server returned an invalid response.' } };
  }
  if (!response.ok) {
    result = {
      error: {
        message: result.error?.message || result.error || result.message || 'Request failed with HTTP ' + response.status,
        code: result.code
      }
    };
  } else if (typeof result.error === 'string') {
    result.error = { message: result.error };
  }
  if (action === 'like-message' && !result.error) result = { likes: result };
  return result;
};