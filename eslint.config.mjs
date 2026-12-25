import next from 'eslint-config-next';

const config = [...next, { ignores: ['.next/**', 'next-env.d.ts', 'docs/**'] }];

export default config;
