import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { esModelo } from '@/lib/modelos';
import { ejecutarChat } from '@/lib/canela.server';
const schema = z.object({ modelo: z.string(), messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(6000) })).min(1).max(100) });
export const Route = createFileRoute('/api/chat')({ server: { handlers: { POST: async ({ request }) => {
 let body; try { body = schema.parse(await request.json()); } catch { return Response.json({ error: 'Solicitud inválida.' }, { status: 400 }); }
 if (!esModelo(body.modelo)) return Response.json({ error: 'Modelo no permitido.' }, { status: 400 });
 if (body.messages.some(m => m.role === 'user' && m.content.length > 500) || body.messages.at(-1)?.role !== 'user') return Response.json({ error: 'Cada consulta admite máximo 500 caracteres y debe terminar en un mensaje del cliente.' }, { status: 400 });
 const model = body.modelo; const history = body.messages.slice(-10); const encoder = new TextEncoder();
 return new Response(new ReadableStream({ start(controller) { void ejecutarChat(model, history, event => { try { controller.enqueue(encoder.encode(JSON.stringify(event) + '\n')); } catch { /* El cliente cerró; la generación continúa hasta terminar. */ } }).finally(() => { try { controller.close(); } catch { /* stream cerrado */ } }); } }), { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } });
} } } });
