import type { ReactElement } from 'react';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';

import type { NextSeoProps } from 'next-seo/pages';

import { Navbar } from '~/components';
import { useSeoProps } from '~/lib';

import type { PropsWithChildren } from 'react';

interface BlogLayoutProps {
	seo?: Partial<NextSeoProps>;
}

export function BlogLayout({ children, seo }: PropsWithChildren<BlogLayoutProps>): ReactElement {
	const seoProps = useSeoProps({
		title: 'vncsmnl ─ blog',
		...seo,
	});

	return (
		<>
			<Head>{generateNextSeo(seoProps as NextSeoProps)}</Head>
			<Navbar.Standard />
			<main className="flex flex-col justify-center sm:px-8">{children}</main>
		</>
	);
}
