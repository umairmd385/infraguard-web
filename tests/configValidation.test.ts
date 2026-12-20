import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPlaygroundYaml,
  formatYamlScalar,
  hasUnsafeYamlChars,
  isValidCidr,
  isValidDomainInput,
  validatePlaygroundConfig,
} from '../src/utils/configValidation.ts';

const baseConfig = {
  projectName: 'example-audit',
  environment: 'production',
  domains: ['example.com'],
  cidrs: [],
  network: 'public' as const,
  activity: 'baseline',
  modules: ['dns', 'email', 'tls', 'http'],
  resolver: '',
  failOn: 'high',
};

test('valid public baseline passes pre-check with zero errors', () => {
  assert.deepEqual(validatePlaygroundConfig(baseConfig), []);
  const yaml = buildPlaygroundYaml(baseConfig);
  assert.match(yaml, /^version: 1\n/);
  assert.match(yaml, /modules: \[dns, email, tls, http\]/);
});

test('rejects empty scope, empty modules, and oversized domain/target inputs', () => {
  const emptyScope = validatePlaygroundConfig({ ...baseConfig, domains: [], cidrs: [] });
  assert.ok(emptyScope.some((e) => e.field === 'scope' && e.exitCode === 2));

  const emptyModules = validatePlaygroundConfig({ ...baseConfig, modules: [] });
  assert.ok(emptyModules.some((e) => e.field === 'assessment.modules' && e.exitCode === 2));

  const tooManyTargets = validatePlaygroundConfig({
    ...baseConfig,
    domains: Array.from({ length: 101 }, (_, i) => `host-${i}.example.com`),
  });
  assert.ok(tooManyTargets.some((e) => e.field === 'scope' && e.exitCode === 2));

  const oversizedDomain = `${'a'.repeat(250)}.com`;
  assert.equal(isValidDomainInput(oversizedDomain), false);
  const oversizedErr = validatePlaygroundConfig({ ...baseConfig, domains: [oversizedDomain] });
  assert.ok(oversizedErr.some((e) => e.field === 'scope.domains' && e.exitCode === 2));

  const oversizedEnv = validatePlaygroundConfig({
    ...baseConfig,
    environment: 'e'.repeat(65),
  });
  assert.ok(oversizedEnv.some((e) => e.field === 'project.environment' && e.exitCode === 2));
});

test('blocks YAML injection payloads and unsafe directives in user-controlled fields', () => {
  assert.equal(hasUnsafeYamlChars('prod\n  evil: true'), true);
  assert.equal(hasUnsafeYamlChars('---'), true);
  assert.equal(hasUnsafeYamlChars('&anchor'), true);
  assert.equal(hasUnsafeYamlChars('!!str foo'), true);

  const injectedEnv = validatePlaygroundConfig({
    ...baseConfig,
    environment: 'production\n  injected_key: true',
  });
  assert.ok(injectedEnv.some((e) => e.field === 'project.environment' && e.exitCode === 2));

  const injectedDomain = validatePlaygroundConfig({
    ...baseConfig,
    domains: ['example.com\n  - evil.internal'],
  });
  assert.ok(injectedDomain.some((e) => e.field === 'scope.domains' && e.exitCode === 2));

  // Serialization itself neutralizes newlines and quotes special strings safely
  const serialized = buildPlaygroundYaml({
    ...baseConfig,
    environment: 'prod\nmalicious: true',
    domains: ['example.com\n  - evil.com'],
  });
  assert.equal(serialized.includes('\nmalicious:'), false);
  assert.equal(serialized.includes('\n  - evil.com'), false);
  assert.equal(formatYamlScalar('hello world: test'), '"hello world: test"');
});

test('rejects unsupported assessment activities while allowing valid CLI modes', () => {
  for (const activity of ['exploit', 'bruteforce']) {
    const errs = validatePlaygroundConfig({ ...baseConfig, activity });
    assert.ok(
      errs.some((e) => e.field === 'assessment.activity' && e.exitCode === 2),
      `expected Exit 2 for activity=${activity}`
    );
  }
  const activeNoGrant = validatePlaygroundConfig({ ...baseConfig, activity: 'active' });
  assert.ok(activeNoGrant.some((e) => e.field === 'authorization' && e.exitCode === 3));
});

test('rejects invalid domains, raw IPs, URLs, numeric TLDs, and handles Unicode IDN properly', () => {
  assert.equal(isValidDomainInput('example.com'), true);
  assert.equal(isValidDomainInput('Example.COM.'), true);
  assert.equal(isValidDomainInput('bücher.example'), true);
  assert.equal(isValidDomainInput('192.0.2.1'), false);
  assert.equal(isValidDomainInput('2130706433'), false);
  assert.equal(isValidDomainInput('https://example.com'), false);
  assert.equal(isValidDomainInput('example.com:443'), false);
  assert.equal(isValidDomainInput('example.123'), false);
  assert.equal(isValidDomainInput('bad_host.example.com'), false);
  assert.equal(isValidDomainInput('-bad.example.com'), false);

  const badDomainErrs = validatePlaygroundConfig({
    ...baseConfig,
    domains: ['https://example.com', '192.0.2.1'],
  });
  assert.ok(badDomainErrs.some((e) => e.field === 'scope.domains' && e.exitCode === 2));
});

test('blocks cloud metadata endpoints, hostname resolvers, and port 853', () => {
  for (const imds of ['169.254.169.254', '168.63.129.16', 'fd00:ec2::254']) {
    const errs = validatePlaygroundConfig({ ...baseConfig, resolver: imds });
    assert.ok(errs.some((e) => e.field === 'dns.resolver' && e.exitCode === 2));
  }

  const dotErrs = validatePlaygroundConfig({ ...baseConfig, resolver: '1.1.1.1:853' });
  assert.ok(dotErrs.some((e) => e.field === 'dns.resolver' && e.exitCode === 2));

  const nameErrs = validatePlaygroundConfig({ ...baseConfig, resolver: 'dns.example.com' });
  assert.ok(nameErrs.some((e) => e.field === 'dns.resolver' && e.exitCode === 2));
});

test('validates IPv4 and IPv6 CIDR notation accurately', () => {
  assert.equal(isValidCidr('192.0.2.0/24'), true);
  assert.equal(isValidCidr('2001:db8::/32'), true);
  assert.equal(isValidCidr('999.0.0.1/24'), false);
  assert.equal(isValidCidr('10.0.0.0/33'), false);
  assert.equal(isValidCidr('example.com'), false);

  const cidrErrs = validatePlaygroundConfig({ ...baseConfig, cidrs: ['999.0.0.1/24'] });
  assert.ok(cidrErrs.some((e) => e.field === 'scope.cidrs' && e.exitCode === 2));
});

test('requires safe grants_file and grant_id for private network without traversal', () => {
  const missingGrant = validatePlaygroundConfig({
    ...baseConfig,
    domains: [],
    cidrs: ['10.20.0.0/24'],
    network: 'private',
  });
  assert.ok(missingGrant.some((e) => e.field === 'authorization' && e.exitCode === 3));

  const traversalGrant = validatePlaygroundConfig({
    ...baseConfig,
    domains: [],
    cidrs: ['10.20.0.0/24'],
    network: 'private',
    grantsFile: '../outside/grants.yaml',
    grantId: 'GR-2026-001',
  });
  assert.ok(traversalGrant.some((e) => e.field === 'authorization' && e.exitCode === 3));

  const withGrant = {
    ...baseConfig,
    domains: [],
    cidrs: ['10.20.0.0/24'],
    network: 'private' as const,
    grantsFile: './grants.yaml',
    grantId: 'GR-2026-001',
  };
  assert.deepEqual(validatePlaygroundConfig(withGrant), []);
  const yaml = buildPlaygroundYaml(withGrant);
  assert.match(yaml, /grants_file: \.\/grants\.yaml/);
  assert.match(yaml, /grant_id: GR-2026-001/);
});

test('playground validation and YAML generation never invoke fetch or network requests', () => {
  const originalFetch = globalThis.fetch;
  let fetchCalled = false;
  globalThis.fetch = (() => {
    fetchCalled = true;
    throw new Error('fetch must never be called by playground');
  }) as typeof fetch;

  try {
    const errs = validatePlaygroundConfig(baseConfig);
    const yaml = buildPlaygroundYaml(baseConfig);
    assert.equal(errs.length, 0);
    assert.ok(yaml.includes('example.com'));
    assert.equal(fetchCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('m10 preview mode permits full roadmap activities while enforcing explicit grants on elevated scopes', () => {
  const missingElevatedGrant = validatePlaygroundConfig(
    {
      ...baseConfig,
      activity: 'internal',
      modules: ['aws-iam', 'k8s-rbac'],
    },
    { allowM10Preview: true }
  );
  assert.ok(missingElevatedGrant.some((e) => e.field === 'authorization' && e.exitCode === 3));

  const validElevated = validatePlaygroundConfig(
    {
      ...baseConfig,
      activity: 'internal',
      modules: ['aws-iam', 'k8s-rbac'],
      grantsFile: './grants-aws-ro.yaml',
      grantId: 'GR-AWS-RO-2026',
    },
    { allowM10Preview: true }
  );
  assert.deepEqual(validElevated, []);

  const invalidActivity = validatePlaygroundConfig(
    {
      ...baseConfig,
      activity: 'exploit',
    },
    { allowM10Preview: true }
  );
  assert.ok(invalidActivity.some((e) => e.field === 'assessment.activity' && e.exitCode === 2));
});
