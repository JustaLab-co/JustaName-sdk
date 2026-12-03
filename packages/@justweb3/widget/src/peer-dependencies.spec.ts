import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';

type Manifest = {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

function readManifest(dir: string): Manifest {
  return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
}

// Reads the installed manifest from disk: some packages do not export
// ./package.json, so require.resolve cannot reach it.
function installedManifest(name: string, from: string): Manifest {
  for (let dir = from; dir !== dirname(dir); dir = dirname(dir)) {
    const pkg = join(dir, 'node_modules', name);
    if (existsSync(join(pkg, 'package.json'))) return readManifest(pkg);
  }
  throw new Error(`${name} is not installed`);
}

const alternatives = (range: string) =>
  range.split('||').map((part) => part.trim());

// Major of a ^N alternative, the only form we publish; NaN for any other.
const caretMajor = (part: string) => Number(/^\^(\d+)/.exec(part)?.[1]);

// Whether a dependency's peer range accepts a major, for the forms our
// dependencies use: *, ^N and >=N.
function acceptsMajor(range: string, major: number): boolean {
  return alternatives(range).some((part) => {
    if (part === '*') return true;
    const [, op, min] = /^(\^|>=)(\d+)/.exec(part) ?? [];
    if (op === '^') return Number(min) === major;
    return op === '>=' && Number(min) <= major;
  });
}

const packages = {
  '@justweb3/ui': join(__dirname, '../../ui'),
  '@justweb3/widget': join(__dirname, '..'),
};

describe.each(Object.entries(packages))('%s react peer', (_, dir) => {
  const own = readManifest(dir);
  const parts = alternatives(own.peerDependencies?.react ?? '');

  it('lists only React 18 and later, since ui Form calls React.useId', () => {
    expect(parts.filter((part) => !(caretMajor(part) >= 18))).toEqual([]);
  });

  it('lists only majors every dependency accepts', () => {
    const rejected = Object.keys(own.dependencies ?? {}).flatMap((name) => {
      const range = installedManifest(name, dir).peerDependencies?.react;
      if (!range) return [];
      return parts
        .filter((part) => !acceptsMajor(range, caretMajor(part)))
        .map((part) => `React ${part} is outside ${name}'s ${range}`);
    });
    expect(rejected).toEqual([]);
  });
});
