import type { ReactElement } from 'react';
export function ElementsStyles(): ReactElement {
	return (
		<style global jsx>
			{`
				h1,
				h2,
				h3,
				h4,
				h5,
				h6 {
					@apply dark:text-white;

					a {
						@apply float-left mt-0.5 -ml-5 pr-2 border-none opacity-0 no-underline;

						.icon-link:before {
							content: '#';
						}
					}

					&:hover,
					&:focus {
						a {
							@apply opacity-100 no-underline;
						}
					}
				}

				a {
					@apply dark:text-white no-underline rounded transition duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-primary-500 focus:ring-offset-2;

					.item {
						@apply border-b-0 opacity-60 no-underline transition duration-300 ease-in-out;

						&:hover {
							@apply opacity-100;
						}
					}
				}

				p,
				ul,
				li {
					@apply text-gray-400;
				}

				strong {
					@apply dark:text-white;
				}

				img {
					@apply rounded-3xl object-cover select-none hover:shadow-xl transition ease-in-out duration-300;
				}

				figcaption {
					@apply text-gray-200 dark:text-gray-400 text-center;
				}

				hr {
					@apply my-4 dark:border-gray-600;
				}

				code {
					@apply bg-gray-100 dark:bg-gray-700 p-1 text-gray-400 dark:text-gray-200 rounded;

					&:after,
					&:before {
						@apply hidden;
					}
				}

				pre {
					@apply bg-gray-200 dark:bg-gray-800 m-0 dark:text-white border-2 border-gray-100 dark:border-gray-500 rounded-lg rounded-t-none;
				}

				table {
					@apply w-full my-6 text-left border-collapse border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden;
				}

				thead {
					@apply bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700;
				}

				th {
					@apply px-4 py-3 font-semibold text-gray-900 dark:text-white text-sm tracking-wider border border-gray-200 dark:border-gray-700;
				}

				td {
					@apply px-4 py-3 text-sm text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700;
				}

				ol li::before {
					@apply dark:text-gray-300;
				}

				.remark-code-title {
					@apply light:bg-white px-4 py-2 text-gray-300 dark:text-white font-medium border-2 border-b-0 border-gray-100 dark:border-gray-500 rounded-lg rounded-b-none;
				}

				.katex-display {
					@apply overflow-x-auto overflow-y-hidden py-3 my-4 text-gray-900 dark:text-gray-100;
				}

				.katex {
					@apply text-gray-900 dark:text-gray-100;
				}
			`}
		</style>
	);
}
