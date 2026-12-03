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

// With SDK_LIVE_TESTS=true a missing key would skip every live test and the run
// would still pass, so the live specs call this at load and fail instead.
export const checkLiveEnv = (env: Record<string, string | undefined>): void => {
  if (env['SDK_LIVE_TESTS'] !== 'true') return;
  const missing = REQUIRED_ENV.filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(`SDK_LIVE_TESTS=true but missing ${missing.join(', ')}`);
  }
};
