import { Hono } from 'hono';

export interface Env {
	AI: Ai;
	VECTORIZE: VectorizeIndex;
	CHAT_SESSION: DurableObjectNamespace;
}

interface ChatMessage {
	role: 'system' | 'user' | 'assistant';
	content: string;
}

type VectorMetadata = {
	url: string;
	title: string;
	text: string;
};

export class ChatSession {
	state: DurableObjectState;
	env: Env;

	constructor(state: DurableObjectState, env: Env) {
		this.state = state;
		this.env = env;
	}

	async fetch(request: Request): Promise<Response> {
		const { message }: { message: string } = await request.json();

		let messages: ChatMessage[] = (await this.state.storage.get('messages')) || [];

		messages.push({ role: 'user', content: message });

		const ai = this.env.AI;

		const embeddings = await ai.run('@cf/baai/bge-small-en-v1.5', {
			text: [message],
		});
		const queryVector = embeddings.data[0];

		const vectorMatches = await this.env.VECTORIZE.query(queryVector, {
			topK: 1,
			returnMetadata: true,
		});

		let context = '';
		let source = null;
		if (vectorMatches.matches.length > 0) {
			const bestMatch = vectorMatches.matches[0];
			context = bestMatch.metadata.text;
			source = {
				title: bestMatch.metadata.title,
				url: bestMatch.metadata.url,
			};
		}

		const systemPrompt = `You are a helpful Cloudflare expert. Answer the user's question based *only* on the following context. If the context doesn't have the answer, say "I'm sorry, I don't have information on that topic.":\n\n--- CONTEXT ---\n${context}\n--- END CONTEXT ---`;

		const messagesForAI: ChatMessage[] = [
			{ role: 'system', content: systemPrompt },
			...messages,
		];

		const chatResponse = await ai.run('@cf/meta/llama-3-8b-instruct', {
			messages: messagesForAI,
		});

		const aiResponse = chatResponse.response || "I'm sorry, I encountered an error.";

		messages.push({ role: 'assistant', content: aiResponse });

		await this.state.storage.put('messages', messages);

		return new Response(
			JSON.stringify({
				response: aiResponse,
				source: source,
			}),
			{ headers: { 'Content-Type': 'application/json' } }
		);
	}
}

const app = new Hono<{ Bindings: Env }>();

// This endpoint now just forwards the request to a Durable Object.
app.post('/chat', async (c) => {
	const doId = c.env.CHAT_SESSION.idFromName('test-session');
	const stub = c.env.CHAT_SESSION.get(doId);

	return stub.fetch(c.req.raw);
});

// A simple root endpoint to check if the worker is running
app.get('/', (c) => {
	return c.text('Cloudflare AI Assistant is running!');
});

export default {
	fetch: app.fetch,
	durableObjects: {
		ChatSession: ChatSession,
	},
};
