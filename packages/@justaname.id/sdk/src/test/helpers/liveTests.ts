const REQUIRED_ENV = [
  'SDK_JUSTANAME_TEST_API_KEY',
  'SDK_ENS_DOMAIN',
  'SDK_SEPOLIA_PROVIDER_URL',
  'SDK_MAINNET_PROVIDER_URL',
];

// Live suites write to the JustaName API and resolve names on chain, so they
// only run when SDK_LIVE_TESTS=true is set on top of the live env.
export const liveTestsEnabled = (
  env: Record<string, string | undefined>
): boolean =>
  env['SDK_LIVE_TESTS'] === 'true' &&
  REQUIRED_ENV.every((key) => Boolean(env[key]));
