import { liveTestsEnabled } from './liveTests';

const configured = {
  SDK_JUSTANAME_TEST_API_KEY: 'key',
  SDK_ENS_DOMAIN: 'example.eth',
  SDK_SEPOLIA_PROVIDER_URL: 'https://sepolia.example',
  SDK_MAINNET_PROVIDER_URL: 'https://mainnet.example',
};

describe('liveTestsEnabled', () => {
  it('stays off when the live env is configured but not opted in', () => {
    expect(liveTestsEnabled(configured)).toBe(false);
  });

  it.each(['false', '1', 'TRUE', ''])(
    'stays off when SDK_LIVE_TESTS is %p',
    (flag) => {
      expect(liveTestsEnabled({ ...configured, SDK_LIVE_TESTS: flag })).toBe(
        false
      );
    }
  );

  it.each(Object.keys(configured))(
    'stays off when opted in without %s',
    (missing) => {
      const env = { ...configured, SDK_LIVE_TESTS: 'true', [missing]: '' };
      expect(liveTestsEnabled(env)).toBe(false);
    }
  );

  it('turns on when opted in with the live env configured', () => {
    expect(liveTestsEnabled({ ...configured, SDK_LIVE_TESTS: 'true' })).toBe(
      true
    );
  });
});
