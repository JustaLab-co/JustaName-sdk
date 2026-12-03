import { execSync } from 'child_process';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { parse } from 'dotenv';

// The test target hashes the output of a runtime command so that turning on
// SDK_LIVE_TESTS in the package .env is a cache miss. The command runs here
// as Nx runs it, from a workspace root, against a throwaway copy of the .env.
const projectRoot = join(__dirname, '../../..');
const workspaceRoot = join(projectRoot, '../../..');
const envPath = 'packages/@justaname.id/sdk/.env';

const project = JSON.parse(
  readFileSync(join(projectRoot, 'project.json'), 'utf-8')
);
const runtime: string = project.targets.test.inputs.find(
  (input: { runtime?: string }) => input.runtime
).runtime;

let root: string;

const hashInput = (env?: string): string => {
  rmSync(join(root, envPath), { force: true });
  if (env !== undefined) writeFileSync(join(root, envPath), env);
  return execSync(runtime, {
    cwd: root,
    env: { ...process.env, NODE_PATH: join(workspaceRoot, 'node_modules') },
  }).toString();
};

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), 'sdk-live-tests-'));
  mkdirSync(join(root, 'packages/@justaname.id/sdk'), { recursive: true });
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('SDK_LIVE_TESTS cache input', () => {
  const keys = 'SDK_JUSTANAME_TEST_API_KEY=secret-key\n';

  it('is empty without a package .env', () => {
    expect(hashInput()).toBe('');
  });

  it('ignores the other keys in the file', () => {
    expect(hashInput(keys)).toBe(hashInput());
  });

  it.each([
    'SDK_LIVE_TESTS=true',
    'export SDK_LIVE_TESTS=true',
    '  SDK_LIVE_TESTS=true',
    'SDK_LIVE_TESTS = true',
    'SDK_LIVE_TESTS: true',
    'SDK_LIVE_TESTS="true"',
    'A=1\rSDK_LIVE_TESTS=true',
  ])('changes when dotenv reads the flag from %j', (line) => {
    const env = `${keys}${line}\n`;
    expect(parse(env)['SDK_LIVE_TESTS']).toBe('true');
    const input = hashInput(env);
    expect(input).not.toBe(hashInput(keys));
    expect(input).not.toContain('secret-key');
  });

  it('does not change for a commented out flag', () => {
    expect(hashInput(`${keys}# SDK_LIVE_TESTS=true\n`)).toBe(hashInput(keys));
  });
});
