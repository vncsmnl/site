import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const nextVitals = require('eslint-config-next/core-web-vitals');

// Note: @typescript-eslint/eslint-plugin refuses to load on TypeScript 7 (see
// typescript-eslint#10940), so only the Next.js config (parser + react rules) is used for now.
export default [
	{ ignores: ['.next/**', 'out/**', 'node_modules/**', 'next-env.d.ts', '*.config.js'] },
	...nextVitals,
	{
		rules: {
			'react/no-unknown-property': ['error', { ignore: ['jsx', 'global'] }],
		},
	},
];
