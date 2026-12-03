import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import * as dotenv from 'dotenv';
import SignIn from '../../../lib/features/sign-in';
import { OffchainResolvers } from '../../../lib/features';
import { JustaName } from '../../../lib/justaname';
import { ChainId } from '../../../lib/types';

dotenv.config();

const DOMAIN = 'justaname.id';
const URI = 'https://' + DOMAIN;
const CHAIN_ID = (parseInt(process.env["SDK_CHAIN_ID"] as string) || 11155111) as ChainId
const VALID_TTL = 60 * 60 * 24 * 1000; // 1 day

const subnameSigner = privateKeyToAccount(generatePrivateKey());
const subnameToBeAdded = Math.random().toString(36).substring(7);
const JUSTANAME_ENV = process.env['SDK_JUSTANAME_DEV'] === 'true';
const SEPOLIA_PROVIDER_URL = process.env['SDK_SEPOLIA_PROVIDER_URL'] as string;
const MAINNET_PROVIDER_URL = process.env['SDK_MAINNET_PROVIDER_URL'] as string;

describe('SignIn', () => {
  let signIn: SignIn;

  beforeEach(() => {
    signIn = new SignIn({
      siweConfig: {
        domain: DOMAIN,
        origin: URI,
      },
      signInTtl: VALID_TTL,
      chainId: CHAIN_ID,
      offchainResolvers: new OffchainResolvers({
        dev: JUSTANAME_ENV,
      }),
      networks: JustaName.createNetworks([
        {
          chainId: 11155111,
          providerUrl: SEPOLIA_PROVIDER_URL,
        },
        {
          chainId: 1,
          providerUrl: MAINNET_PROVIDER_URL,
        },
      ]),
    });
  });

  it('should create an instance', () => {
    expect(signIn).toBeTruthy();
  });

  it('should generate a nonce', () => {
    expect(signIn.generateNonce()).toBeTruthy();
  });

  it('should generate a different nonce each time', () => {
    const nonce1 = signIn.generateNonce();
    const nonce2 = signIn.generateNonce();
    expect(nonce1).not.toEqual(nonce2);
  });

  it('should request a challenge', async () => {
    const response = signIn.requestSignIn({
      address: subnameSigner.address,
      ens: subnameToBeAdded + '.example.eth',
    });
    expect(response).toBeTruthy();
  });
});
