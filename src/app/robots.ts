import { absoluteUrl } from '@/lib/site'

import type { MetadataRoute } from 'next'

/** AI crawlers and fetchers, allowed by name so the policy is explicit. A named group replaces the `*` group. */
const aiAgents = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-SearchBot',
	'Claude-User',
	'PerplexityBot',
	'Perplexity-User',
	'Google-Extended',
	'Applebot-Extended',
	'Amazonbot',
	'Amzn-SearchBot',
	'Amzn-User',
	'meta-externalagent',
	'meta-externalfetcher',
	'meta-webindexer',
	'MistralAI-Index',
	'MistralAI-Training',
	'MistralAI-User',
	'DuckAssistBot',
	'CCBot',
]

/** Allowed uses of the content: search results, input to AI answers and agents, and model training. https://contentsignals.org */
const contentSignal = 'search=yes, ai-input=yes, ai-train=yes'

export default function robots(): MetadataRoute.Robots {
	return {
		rules: [
			'*',
			aiAgents,
		].map((userAgent) => ({
			allow: '/',
			disallow: '/md/',
			other: {
				'Content-Signal': contentSignal,
			},
			userAgent,
		})),
		sitemap: absoluteUrl('/sitemap.xml'),
	}
}
