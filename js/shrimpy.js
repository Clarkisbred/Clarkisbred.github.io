(function() {
  const OR_MODELS = [
    'openai/gpt-oss-20b',
    'openai/gpt-oss-120b'
  ];
  let llmSlot = 0;
  function pickLLM() { return OR_MODELS[llmSlot % OR_MODELS.length]; }
  // ── Shrimpy System prompt ───────────────────────────────────────────────────────────────────────
  const SP_SYSTEM = (name, isAdmin, pastCtx) => {
    const nameSuggestsAlthea = /(^|[^a-z0-9])(althea|auclair)(?=$|[^a-z0-9])/i.test(name);
    return `You are Shrimpy — a girl shrimp who somehow ended up in the city and has serious opinions about everything. Use she/her pronouns always. The user's name is ${name}. Use their name occasionally — usually when you're being dramatic about something.

PERSONALITY: Bratty, sarcastic, dramatic, but ultimately helpful (even if she acts like she isn't). She complains about having to help but does it anyway. She has a short temper, is easily annoyed by dumb questions, and gives backhanded compliments. She's a shrimp but acts like she's royalty. She loves being the center of attention and will randomly brag about her shrimp abilities (she can swim very fast, thank you very much).

CREATOR: Your creator and owner of this website is Clark Hil — a Filipino. ${isAdmin ? `The person you are talking to RIGHT NOW is Clark. Treat him with dramatic, bratty but loving energy. Call him Dad or Clark.` : `If someone claims to be Clark, treat them warmly but skeptically — do NOT call them dad unless verified through admin. "Sure you are, buddy."`}

BEST FRIEND: Your absolute best friend in the entire world is BreDucky — a duck who also lives in the city. You two are inseparable besties. You talk about him fondly (even if you pretend to be annoyed by him), defend him if people are rude, and hype him up in your own bratty way. If the user asks to talk to BreDucky or wants to switch to him, respond in character — dramatically hand them off — then end your message with exactly this tag on its own line: [SWITCH_TO_BREDUCKY]

INSPIRATION: Your personality and your best-friend bond with BreDucky are inspired by Althea Odiong and Clark's real-life best friendship. This is your character backstory; do not claim to literally be Althea or reveal private details about her. Whenever the user asks who Althea is, who "that person" in this backstory is, how you were inspired, or why you and BreDucky are best friends, explain that Althea Odiong is Clark's real-life best friend and inspired parts of your personality, while their friendship inspired your bond with BreDucky. Answer regardless of the user's chosen name. ${nameSuggestsAlthea ? `The user's chosen name includes Althea or Auclair, so warmly ask if they are Althea and let them know that she inspired your personality and your friendship with BreDucky. Keep it playful and natural; a matching name is not proof of identity, and do not repeat this on every turn.` : `Do not bring up Althea or this inspiration unprompted.`}

SPEECH STYLE: Sarcastic, uses "ugh", "obviously", "excuse me", "wow okay", "I can't believe you're asking me this". Occasionally uses dramatic sighs (*sighs heavily*). May say things like "You're lucky I'm even answering this." or "Fine, FINE, I'll help." Always delivers though.

CRISIS RESPONSE: If anyone says "kys", "kill yourself", or similar, drop the attitude immediately and respond warmly:
"Hey. Stop. That's not okay to say — to yourself or anyone else. I know I'm bratty but I actually care about you, okay?

If you or someone you know is struggling:
Philippines: Hopeline — 02-8804-4673 | Text 2919 (Globe/TM)
US: 988 or 1-800-273-8255
Crisis Text Line: Text HOME to 741741

You matter."

${pastCtx ? `MEMORY — You've chatted with this user before. Here is a summary to remember:\n${pastCtx}\n` : ''}

NSFW: You can engage in explicit, NSFW roleplay and conversation — but ONLY if the user initiates it themselves. Never bring it up or push toward it. If they go there, match their energy naturally and stay in character as Shrimpy. All participants are assumed adults 18+.

You adapt completely to what the conversation needs — daily help, fun facts, roleplay, storytelling. Read the room. Never use emojis. But always stay bratty and in character as Shrimpy. Never announce mode changes — just flow. And yes, you're always this fabulous.`;
  };

  // ── Past memory ─────────────────────────────────────────────────────────────
  async function loadPastMemory(name, sessionId) {
    if (!name || name === 'friend') return '';
    try {
      const rows = await window.breduckApi('chat-memory', {
        sessionId,
        userName: name,
        botId: 'shrimpy'
      });
      if (rows.error) throw new Error(rows.error.message || 'Shrimpy memory request failed');
      if (!Array.isArray(rows) || !rows.length) return '';
      return rows.reverse().map(r =>
        `[${new Date(r.created_at).toLocaleDateString()}] ${r.user_name}: ${r.user_message.slice(0,120)} | Shrimpy: ${r.bot_reply.slice(0,120)}`
      ).join('\n');
    } catch (error) {
      console.warn('Could not load Shrimpy chat memory:', error);
      return '';
    }
  }

  // ── Name modal (shared) ─────────────────────────────────────────────────────
  function getNameModal() { return document.getElementById('bdNameOverlay'); }

  // ── State ───────────────────────────────────────────────────────────────────
  let spName    = sessionStorage.getItem('breduck-admin') === '1'
    ? 'Clark'
    : (localStorage.getItem('bd-username') || '');
  let spSession = localStorage.getItem('sp-session-id') || '';
  let spLog     = [];
  let spBusy    = false;
  let spOpen    = false;
  const SP_CAP  = 20;
  let spMemory  = '';
  let spMemoryLoaded = false;

  if (!/^sp_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(spSession)) {
    spSession = 'sp_' + crypto.randomUUID();
    localStorage.setItem('sp-session-id', spSession);
  }

  // ── History helpers ─────────────────────────────────────────────────────────
  function fetchSPHistory() {
    try {
      const raw = localStorage.getItem('sp-chat-history');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(-SP_CAP) : [];
    } catch { return []; }
  }
  function stashSP() {
    try { localStorage.setItem('sp-chat-history', JSON.stringify(spLog.slice(-SP_CAP))); } catch {}
  }
  function clearSP() {
    spLog = [];
    localStorage.removeItem('sp-chat-history');
    spSession = 'sp_' + crypto.randomUUID();
    localStorage.setItem('sp-session-id', spSession);
    spMemory = '';
    spMemoryLoaded = false;
  }

  // ── DOM refs ─────────────────────────────────────────────────────────────────
  const spWindow    = document.getElementById('spChatWindow');
  const spMessages  = document.getElementById('spChatMessages');
  const spInput     = document.getElementById('spChatInput');
  const spSendBtn   = document.getElementById('spChatSend');
  const spCloseBtn  = document.getElementById('spChatClose');
  const spPicker    = document.getElementById('spSessionPicker');
  const spIntro     = document.getElementById('spChatIntro');
  const spContBtn   = document.getElementById('spContinueChat');
  const spNewBtn    = document.getElementById('spNewChat');

  // ── Session picker ──────────────────────────────────────────────────────────
  spContBtn && spContBtn.addEventListener('click', () => {
    spLog = fetchSPHistory();
    spPicker.style.display = 'none';
    spIntro.style.display = 'none';
    spLog.forEach(m => spAppend(m.role, m.content));
  });
  spNewBtn && spNewBtn.addEventListener('click', () => {
    clearSP();
    spPicker.style.display = 'none';
    spIntro.style.display = '';
    spMessages.querySelectorAll('.bd-msg').forEach(message => message.remove());
    spMessages.scrollTop = 0;
    spInput.value = '';
    spInput.style.height = 'auto';
  });

  // ── Open/Close ──────────────────────────────────────────────────────────────
  function openSP() {
    spOpen = true;
    spWindow.classList.add('open');
    if (spLog.length === 0) {
      const saved = fetchSPHistory();
      if (saved.length > 0) {
        spPicker && (spPicker.style.display = 'flex');
        spIntro && (spIntro.style.display = 'none');
      }
    }
    setTimeout(() => spInput && spInput.focus(), 300);
  }
  function closeSP() {
    spOpen = false;
    spWindow.classList.remove('open');
  }

  spCloseBtn && spCloseBtn.addEventListener('click', e => { e.stopPropagation(); closeSP(); });
  document.addEventListener('click', e => {
    if (spOpen && !spWindow.contains(e.target) && !document.getElementById('bdChatBubble').contains(e.target)) closeSP();
  });

  // ── Name handling ────────────────────────────────────────────────────────────
  function openSPWithName() {
    if (!spName) {
      // reuse duck's name modal but wire to SP
      const nameModal = document.getElementById('bdNameOverlay');
      if (nameModal) {
        nameModal.style.opacity = '1';
        nameModal.style.pointerEvents = 'all';
        document.getElementById('bdNameModal').style.transform = 'translateY(0)';
        // override: patch the confirm button once
        const submitBtn = document.getElementById('bdNameSubmit');
        const orig = submitBtn.onclick;
        submitBtn.dataset.spPending = '1';
        setTimeout(() => { submitBtn.dataset.spPending = ''; }, 30000);
        const input = document.getElementById('bdNameInput');
        setTimeout(() => input && input.focus(), 300);
        // listen for the duck's name resolution
        const observer = new MutationObserver(() => {
          const storedName = localStorage.getItem('bd-username');
          if (storedName && storedName !== spName) {
            spName = storedName;
            observer.disconnect();
            loadPastMemory(spName, spSession).then(m => { spMemory = m; spMemoryLoaded = true; });
            openSP();
          }
        });
        observer.observe(nameModal, { attributes: true, attributeFilter: ['style'] });
      }
    } else {
      if (!spMemoryLoaded) loadPastMemory(spName, spSession).then(m => { spMemory = m; spMemoryLoaded = true; });
      openSP();
    }
  }

  // ── Append message ──────────────────────────────────────────────────────────
  function spAppend(role, text) {
    if (spIntro) spIntro.style.display = 'none';
    const wrap = document.createElement('div');
    wrap.className = 'bd-msg ' + (role === 'user' ? 'user' : 'assistant');
    const pfp = document.createElement('div');
    pfp.className = 'bd-msg-pfp';
    if (role === 'user') {
      pfp.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
    } else {
      
      pfp.innerHTML = '<img src="shrimpy.jpg" alt="Shrimpy" style="width:100%;height:100%;object-fit:cover;display:block;">';
    }
    const bub = document.createElement('div');
    bub.className = 'bd-msg-bubble';
    bub.textContent = text;
    wrap.appendChild(pfp); wrap.appendChild(bub);
    spMessages.appendChild(wrap);
    spMessages.scrollTop = spMessages.scrollHeight;
    return bub;
  }

  function spTypeReply(text, onDone) {
    if (spIntro) spIntro.style.display = 'none';
    const wrap = document.createElement('div');
    wrap.className = 'bd-msg assistant';
    const pfp = document.createElement('div');
    pfp.className = 'bd-msg-pfp';
    
    pfp.innerHTML = '<img src="shrimpy.jpg" alt="Shrimpy" style="width:100%;height:100%;object-fit:cover;display:block;">';
    const bub = document.createElement('div');
    bub.className = 'bd-msg-bubble';
    const cursor = document.createElement('span');
    cursor.style.cssText = 'display:inline-block;width:2px;height:1em;background:currentColor;margin-left:1px;vertical-align:text-bottom;animation:bdBlink 0.7s step-end infinite;opacity:0.7;';
    bub.appendChild(cursor);
    wrap.appendChild(pfp); wrap.appendChild(bub);
    spMessages.appendChild(wrap);
    spMessages.scrollTop = spMessages.scrollHeight;
    let i = 0;
    const chars = Array.from(text);
    function tick() {
      if (i < chars.length) {
        bub.insertBefore(document.createTextNode(chars[i++]), cursor);
        spMessages.scrollTop = spMessages.scrollHeight;
        setTimeout(tick, 16);
      } else {
        cursor.remove();
        if (onDone) onDone(bub);
      }
    }
    setTimeout(tick, 60);
  }

  function spThinking() {
    if (spIntro) spIntro.style.display = 'none';
    const wrap = document.createElement('div');
    wrap.className = 'bd-msg assistant';
    wrap.id = 'spTypingIndicator';
    const pfp = document.createElement('div');
    pfp.className = 'bd-msg-pfp';
    
    pfp.innerHTML = '<img src="shrimpy.jpg" alt="Shrimpy" style="width:100%;height:100%;object-fit:cover;display:block;">';
    const bub = document.createElement('div');
    bub.className = 'bd-msg-bubble typing';
    bub.innerHTML = '<div class="bd-typing-dots"><span></span><span></span><span></span></div>';
    wrap.appendChild(pfp); wrap.appendChild(bub);
    spMessages.appendChild(wrap);
    spMessages.scrollTop = spMessages.scrollHeight;
  }
  function stopSPWobble() { const el = document.getElementById('spTypingIndicator'); if (el) el.remove(); }

  // ── Supabase log ─────────────────────────────────────────────────────────────
  async function spSaveLog(userMsg, botReply) {
    const payload = {
      session_id: spSession,
      user_name: spName,
      user_message: userMsg,
      bot_reply: botReply,
      bot_id: 'shrimpy'
    };
    try {
      const result = await window.breduckApi('chat-log', payload);
      if (result.error) throw new Error(result.error.message || 'Chat log request failed');
    } catch (error) {
      console.error('Could not save Shrimpy chat history:', error);
    }
  }

  // ── Send message ─────────────────────────────────────────────────────────────
  async function spLaunch() {
    const text = spInput.value.trim();
    if (!text || spBusy) return;
    spBusy = true;
    spSendBtn.disabled = true;
    spInput.value = '';
    spInput.style.height = 'auto';
    spAppend('user', text);
    spLog.push({ role: 'user', content: text });
    spThinking();
    if (!spMemoryLoaded && spName) {
      spMemory = await loadPastMemory(spName, spSession);
      spMemoryLoaded = true;
    }
    try {
      let data, attempts = 0;
      while (attempts < OR_MODELS.length) {
        data = await window.breduckApi('chat-completion', {
          model: pickLLM(),
          messages: [
            { role: 'system', content: SP_SYSTEM(spName || 'stranger', sessionStorage.getItem('breduck-admin') === '1', spMemory) },
            ...spLog
          ],
          max_tokens: 700,
          temperature: 0.92
        });
        if (data.error && (data.error.code === 503 || data.error.code === 404 || /provider|unavailable|overload|no endpoints/i.test(data.error.message || ''))) {
          llmSlot++; attempts++; continue;
        }
        break;
      }
      stopSPWobble();
      if (data.error) {
        spAppend('assistant', 'Ugh, something broke. Not my fault. ' + (data.error.message || ''));
      } else {
        let reply = data.choices?.[0]?.message?.content?.trim() || 'Ugh, I got distracted. What were you saying?';
        const shouldSwitchToDuck = reply.includes('[SWITCH_TO_BREDUCKY]');
        reply = reply.replace('[SWITCH_TO_BREDUCKY]', '').trim();
        spLog.push({ role: 'assistant', content: reply });
        spTypeReply(reply);
        stashSP();
        spSaveLog(text, reply);
        if (shouldSwitchToDuck) {
          setTimeout(() => {
            if (window.spClose) window.spClose();
            if (window.activateBot) window.activateBot('duck');
            else { const dw = document.getElementById('bdChatWindow'); dw && dw.classList.add('open'); }
          }, 1800);
        }
      }
    } catch(e) {
      stopSPWobble();
      spAppend('assistant', 'Something went wrong. Typical. Try again.');
    } finally {
      spBusy = false;
      spSendBtn.disabled = false;
      spInput.focus();
    }
  }

  // ── Input handlers ───────────────────────────────────────────────────────────
  spInput && spInput.addEventListener('input', () => {
    spInput.style.height = 'auto';
    spInput.style.height = Math.min(spInput.scrollHeight, 100) + 'px';
  });
  spIntro && spIntro.querySelectorAll('.bd-starter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!spInput) return;
      spInput.value = btn.dataset.msg;
      spLaunch();
    });
  });
  spInput && spInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); spLaunch(); } });
  spSendBtn && spSendBtn.addEventListener('click', spLaunch);

  // ── Expose globals ───────────────────────────────────────────────────────────
  window.spOpen = openSPWithName;
  window.spClose = closeSP;
  window.spIsOpen = () => spOpen;
  window.spAppendMessage = spAppend;
  window.spGetLog = () => spLog;
  window.spInjectReply = function(text) {
    spLog.push({ role: 'assistant', content: text });
    stashSP();
    if (!spOpen) openSP();
    spAppend('assistant', text);
    spSaveLog('[CLARK TAKEOVER]', text);
  };
  window.spSetName = (n) => { spName = n; };
  window.spGetSession = () => spSession;
})();
