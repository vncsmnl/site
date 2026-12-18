import type { ReactElement } from 'react';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';

import type { NextSeoProps } from 'next-seo/pages';

import { useSeoProps } from '~/lib';

import type { WithChildren, WithProps } from '~/types';

interface DefaultLayoutProps extends WithChildren {
	seo?: Partial<NextSeoProps>;
}

export function ErrorLayout({ children, seo }: DefaultLayoutProps): ReactElement {
	const seoProps = useSeoProps({
		title: 'vncsmnl ─ Whoops!',
		...seo,
	});

	return (
		<>
			<Head>{generateNextSeo(seoProps as NextSeoProps)}</Head>
			<main className="flex flex-col justify-center px-8">
				<div className="relative h-screen pt-24 sm:pt-16 pb-20 px-4 sm:px-6 lg:pb-28 lg:px-8">
					{children}
				</div>
			</main>
		</>
	);
}
