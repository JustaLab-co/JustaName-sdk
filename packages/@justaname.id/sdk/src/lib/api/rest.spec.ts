import axios, { InternalAxiosRequestConfig } from 'axios';
import { restCall } from './rest';

// First versions past the published axios and qs advisories.
const PATCHED = { axios: '1.20.0', qs: '6.16.1' };

const atLeast = (version: string, min: string) => {
  const a = version.split('.').map(Number);
  const b = min.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return true;
};

// Checks the published manifest, not the loaded copy: the nx build removes
// this package's node_modules, so tests resolve the workspace root versions.
describe('http dependencies', () => {
  const { dependencies } = require('../../../package.json');

  it.each(Object.entries(PATCHED))('declares a patched %s', (name, min) => {
    expect(atLeast(dependencies[name], min)).toBe(true);
  });
});

describe('restCall', () => {
  const originalAdapter = axios.defaults.adapter;
  let sent: InternalAxiosRequestConfig | undefined;

  beforeEach(() => {
    sent = undefined;
    axios.defaults.adapter = async (config) => {
      sent = config;
      return {
        data: { result: { data: { ok: true }, error: null } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };
  });

  afterEach(() => {
    axios.defaults.adapter = originalAdapter;
  });

  it('serializes GET arrays as repeated keys and keeps auth headers', async () => {
    const result = await restCall(
      'GET_ALL_OFFCHAIN_RESOLVERS_ROUTE',
      'GET',
      { chainId: 1, coinTypes: [60, 0] } as never,
      {
        xApiKey: 'key',
        xMessage: 'line one\nline two',
        xSignature: '0xsig',
        xAddress: '0xabc',
      } as never
    );

    expect(result).toEqual({ ok: true });
    if (!sent) throw new Error('request was not sent');
    expect(axios.getUri(sent)).toBe(
      'https://api.justaname.id/ens/v1/offchain-resolvers?chainId=1&coinTypes=60&coinTypes=0'
    );
    expect(sent.headers['x-api-key']).toBe('key');
    expect(sent.headers['x-message']).toBe('line one\\nline two');
    expect(sent.headers['x-signature']).toBe('0xsig');
    expect(sent.headers['x-address']).toBe('0xabc');
  });
});
