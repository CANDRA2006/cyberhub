type ChatTurn = { role: 'user' | 'assistant'; content: string };
type DenoRuntime = {
  env: { get: (name: string) => string | undefined };
  serve: (handler: (request: Request) => Response | Promise<Response>) => void;
};

declare const Deno: DenoRuntime;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json; charset=utf-8',
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function getSupabasePublicKey() {
  const legacyKey = Deno.env.get('SUPABASE_ANON_KEY')?.trim();
  if (legacyKey) return legacyKey;

  try {
    const keys = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') ?? '{}') as Record<string, string>;
    return Object.values(keys).find((key) => typeof key === 'string' && key.length > 0) ?? null;
  } catch {
    return null;
  }
}

async function authenticateUser(request: Request): Promise<'authenticated' | 'unauthenticated' | 'unavailable'> {
  const authorization = request.headers.get('Authorization');
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const supabaseKey = getSupabasePublicKey();
  if (!authorization?.startsWith('Bearer ')) return 'unauthenticated';
  if (!supabaseUrl || !supabaseKey) return 'unavailable';

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/auth/v1/user`, {
      headers: { apikey: supabaseKey, Authorization: authorization },
    });
    if (response.status === 401 || response.status === 403) return 'unauthenticated';
    if (!response.ok) return 'unavailable';
    const user = await response.json() as { id?: unknown };
    return typeof user.id === 'string' && user.id.length > 0 ? 'authenticated' : 'unauthenticated';
  } catch {
    return 'unavailable';
  }
}

function isChatTurn(value: unknown): value is ChatTurn {
  if (!value || typeof value !== 'object') return false;
  const turn = value as Partial<ChatTurn>;
  return (turn.role === 'user' || turn.role === 'assistant')
    && typeof turn.content === 'string'
    && turn.content.trim().length > 0
    && turn.content.length <= 2000;
}

function extractReply(payload: { output_text?: unknown; output?: unknown }) {
  if (typeof payload.output_text === 'string' && payload.output_text.trim()) return payload.output_text.trim();
  if (!Array.isArray(payload.output)) return '';

  return payload.output
    .flatMap((item) => {
      if (!item || typeof item !== 'object' || !Array.isArray((item as { content?: unknown }).content)) return [];
      return (item as { content: Array<{ type?: string; text?: string }> }).content
        .filter((part) => part.type === 'output_text' && typeof part.text === 'string')
        .map((part) => part.text ?? '');
    })
    .join('\n')
    .trim();
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ code: 'METHOD_NOT_ALLOWED' }, 405);

  const authState = await authenticateUser(request);
  if (authState === 'unauthenticated') return jsonResponse({ code: 'CHAT_AUTH_REQUIRED' }, 401);
  if (authState === 'unavailable') return jsonResponse({ code: 'CHAT_BACKEND_UNAVAILABLE' }, 503);
  const apiKey = Deno.env.get('OPENAI_API_KEY')?.trim();
  if (!apiKey) return jsonResponse({ code: 'AI_NOT_CONFIGURED' }, 503);

  let requestBody: { messages?: unknown };
  try {
    const contentLength = Number(request.headers.get('content-length'));
    if (Number.isFinite(contentLength) && contentLength > 100_000) {
      return jsonResponse({ code: 'REQUEST_TOO_LARGE' }, 413);
    }
    const rawBody = await request.text();
    if (rawBody.length > 100_000) return jsonResponse({ code: 'REQUEST_TOO_LARGE' }, 413);
    requestBody = JSON.parse(rawBody) as { messages?: unknown };
  } catch {
    return jsonResponse({ code: 'INVALID_REQUEST' }, 400);
  }

  if (!Array.isArray(requestBody.messages) || requestBody.messages.length < 1 || requestBody.messages.length > 10) {
    return jsonResponse({ code: 'INVALID_REQUEST' }, 400);
  }
  if (!requestBody.messages.every(isChatTurn)) return jsonResponse({ code: 'INVALID_REQUEST' }, 400);

  const messages = (requestBody.messages as ChatTurn[]).map((message) => ({
    role: message.role,
    content: message.content.trim(),
  }));
  if (messages[messages.length - 1]?.role !== 'user') return jsonResponse({ code: 'INVALID_REQUEST' }, 400);

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: Deno.env.get('OPENAI_MODEL')?.trim() || 'gpt-6-luna',
        instructions: [
          'You are CyberBot, a clear and practical cybersecurity learning mentor.',
          'Reply in the language used by the latest user message. Keep answers focused and use short sections or examples when they help.',
          'Use the preceding conversation to resolve references and follow-up questions. If a request is ambiguous, ask one specific clarifying question instead of guessing.',
          'Teach defensive security and authorized lab practice. Do not provide instructions that enable unauthorized access, credential theft, malware deployment, or evasion. Redirect such requests to safe defensive explanations.',
          'Never claim that you tested a system or verified current facts unless a tool actually did so. Say when you are uncertain.',
        ].join(' '),
        input: messages,
        max_output_tokens: 900,
        store: false,
      }),
    });

    if (!response.ok) {
      console.error('OpenAI Responses API returned status', response.status);
      if (response.status === 429) return jsonResponse({ code: 'AI_RATE_LIMITED' }, 429);
      if ([400, 401, 403, 404].includes(response.status)) {
        return jsonResponse({ code: 'AI_CONFIGURATION_ERROR' }, 502);
      }
      return jsonResponse({ code: 'AI_PROVIDER_ERROR' }, 502);
    }

    const payload = await response.json() as { output_text?: unknown; output?: unknown };
    const reply = extractReply(payload);
    if (!reply) return jsonResponse({ code: 'AI_EMPTY_RESPONSE' }, 502);
    return jsonResponse({ reply });
  } catch {
    return jsonResponse({ code: 'AI_PROVIDER_ERROR' }, 502);
  }
});
