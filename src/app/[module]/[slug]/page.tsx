import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { JsonLd } from '@/components/json-ld'
import { Loading } from '@/components/loading'
import { PageLink } from '@/components/page-link'
import { getDoc, getDocs, getModule, getSiblings } from '@/lib/content'
import { Markdown } from '@/lib/markdown'
import { absoluteUrl, site } from '@/lib/site'

import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export function generateStaticParams(): {
	module: string
	slug: string
}[] {
	return getDocs().map((doc) => ({
		module: doc.module,
		slug: doc.slug,
	}))
}

export async function generateMetadata({ params }: PageProps<'/[module]/[slug]'>): Promise<Metadata> {
	const { module, slug } = await params
	const doc = getDoc(module, slug)
	if (!doc) {
		return {}
	}
	return {
		alternates: {
			canonical: doc.path,
			types: {
				'text/markdown': doc.markdownPath,
			},
		},
		description: doc.description,
		openGraph: {
			description: doc.description,
			modifiedTime: doc.updated,
			title: doc.title,
			type: 'article',
			url: doc.path,
		},
		title: doc.title,
	}
}

async function Article({ params }: Pick<PageProps<'/[module]/[slug]'>, 'params'>): Promise<ReactNode> {
	const { module: moduleSlug, slug } = await params
	const doc = getDoc(moduleSlug, slug)
	const module = getModule(moduleSlug)
	if (!doc || !module) {
		notFound()
	}
	const { previous, next } = getSiblings(doc)
	return (
		<article className="doc">
			<JsonLd
				data={{
					'@context': 'https://schema.org',
					'@graph': [
						{
							'@type': 'TechArticle',
							dateModified: doc.updated,
							description: doc.description,
							headline: doc.title,
							inLanguage: 'en',
							isPartOf: {
								'@type': 'WebSite',
								name: site.name,
								url: absoluteUrl('/'),
							},
							proficiencyLevel: 'Expert',
							url: absoluteUrl(doc.path),
						},
						{
							'@type': 'BreadcrumbList',
							itemListElement: [
								{
									'@type': 'ListItem',
									item: absoluteUrl('/'),
									name: site.name,
									position: 1,
								},
								{
									'@type': 'ListItem',
									item: absoluteUrl(`/${module.slug}`),
									name: module.title,
									position: 2,
								},
								{
									'@type': 'ListItem',
									item: absoluteUrl(doc.path),
									name: doc.title,
									position: 3,
								},
							],
						},
					],
				}}
			/>
			<nav
				aria-label="Breadcrumb"
				className="crumbs">
				<Link href="/">{site.name}</Link> / <PageLink path={`/${module.slug}`}>{module.title}</PageLink>
			</nav>
			<h1>{doc.title}</h1>
			<p className="lead">{doc.description}</p>
			<p className="meta">
				~{doc.tokens} tokens · <a href={doc.markdownPath}>View as Markdown</a> · <a href="/llms.txt">Index for agents</a> · updated <time dateTime={doc.updated}>{doc.updated}</time>
			</p>
			<Markdown source={doc.body} />
			<nav
				aria-label="Pagination"
				className="pager">
				{previous ? <PageLink path={previous.path}>‹ {previous.title}</PageLink> : <span />}
				{next ? <PageLink path={next.path}>{next.title} ›</PageLink> : <span />}
			</nav>
		</article>
	)
}

/** `params` is read under `<Suspense>`, so that every link to this route shares one prefetched App Shell. */
export default function DocPage({ params }: PageProps<'/[module]/[slug]'>): ReactNode {
	return (
		<Suspense fallback={<Loading />}>
			<Article params={params} />
		</Suspense>
	)
}
