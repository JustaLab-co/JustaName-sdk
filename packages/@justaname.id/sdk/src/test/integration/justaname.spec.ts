import { JustaName } from '../../lib/justaname';
import { configureEnv } from '../helpers/configureEnv';
import { initializeJustaName } from '../helpers/initializeJustaName';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import * as dotenv from 'dotenv';
import { ChainId } from '../../lib/types';
import { ChallengeRequestException } from '../../lib/errors/ChallengeRequest.expection';

dotenv.config();

const subnameSigner = privateKeyToAccount(generatePrivateKey());
const CHAIN_ID = parseInt(process.env['SDK_CHAIN_ID'] as string) as ChainId;
const SEPOLIA_PROVIDER_URL = process.env['SDK_SEPOLIA_PROVIDER_URL'] as string;
const MAINNET_PROVIDER_URL = process.env['SDK_MAINNET_PROVIDER_URL'] as string;

describe('justaname', () => {
  let justaname: JustaName;

  beforeAll(async () => {
    await configureEnv();
    justaname = initializeJustaName();
  });

  it('should initialize JustaName', () => {
    expect(justaname).toBeInstanceOf(JustaName);
    expect(justaname).toBeDefined();
  });

  it('should request a challenge', async () => {
    const challenge = justaname.siwe.requestChallenge({
      // 30mins
      ttl: 1800000,
      chainId: CHAIN_ID,
      origin: 'http://localhost:3333',
      address: '0x59c44836630760F97b74b569B379ca94c37B93ca',
      domain: 'justaname.id',
    });
    expect(challenge).toBeDefined();
  });

  it('should throw an error if domain and origin are not provided in config or function call', async () => {
    const justaname = JustaName.init({
      networks: [
        {
          chainId: 1,
          providerUrl: MAINNET_PROVIDER_URL,
        },
        {
          chainId: 11155111,
          providerUrl: SEPOLIA_PROVIDER_URL,
        },
      ],
    });
    expect(() => {
      return justaname.siwe.requestChallenge({
        address: '0x59c44836630760F97b74b569B379ca94c37B93ca',
      });
    }).toThrow(ChallengeRequestException.originRequired());
  });

  it('should sign in be 1 day', async () => {
    const challenge = justaname.signIn.requestSignIn({
      address: subnameSigner.address,
      ens: 'siwj.jaw.eth',
      ttl: 1000 * 60 * 60 * 24,
    });
    const issuedAt = challenge.split('Issued At: ')[1].split('\n')[0];
    const expirationTime = challenge
      .split('Expiration Time: ')[1]
      .split('\n')[0];

    const issuedAtDate = new Date(issuedAt);
    const expirationTimeDate = new Date(expirationTime);

    const difference = expirationTimeDate.getTime() - issuedAtDate.getTime();

    expect(difference).toBe(1000 * 60 * 60 * 24);
  });
});
