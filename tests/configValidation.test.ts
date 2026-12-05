import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPlaygroundYaml,
  isValidCidr,
  validatePlaygroundConfig,
} from '../src/utils/configValidation.ts';

test('valid public baseline passes pre-check with zero errors', () => {
  const input = {
    projectName: 'example-audit',
    environment: 'production',
    domains: ['example.com'],
    cidrs: [],
    network: 'public' as const,
    activity: 'baseline' as const,
    modules: ['dns', 'email', 'tls', 'http'],
    resolver: '',
    failOn: 'high',
  };
  assert.deepEqual(validatePlaygroundConfig(input), []);
  const yaml = buildPlaygroundYaml(input);
  assert.match(yaml, /^version: 1\n/);
  assert.match(yaml, /modules: \[dns, email, tls, http\]/);
});

test('blocks cloud metadata endpoints and port 853 on dns.resolver', () => {
  const base = {
    projectName: 'cloud-audit',
    environment: 'production',
    domains: ['example.com'],
    cidrs: [],
    network: 'public' as const,
    activity: 'baseline' as const,
    modules: ['dns'],
    failOn: 'high',
  };

  const imdsErrs = validatePlaygroundConfig({ ...base, resolver: '169.254.169.254' });
  assert.equal(imdsErrs.length, 1);
  assert.equal(imdsErrs[0].field, 'dns.resolver');
  assert.equal(imdsErrs[0].exitCode, 2);

  const dotErrs = validatePlaygroundConfig({ ...base, resolver: '1.1.1.1:853' });
  assert.equal(dotErrs.length, 1);
  assert.equal(dotErrs[0].field, 'dns.resolver');
  assert.equal(dotErrs[0].exitCode, 2);
});

test('validates IPv4 and IPv6 CIDR notation accurately', () => {
  assert.equal(isValidCidr('192.0.2.0/24'), true);
  assert.equal(isValidCidr('2001:db8::/32'), true);
  assert.equal(isValidCidr('999.0.0.1/24'), false);
  assert.equal(isValidCidr('example.com'), false);
});

test('requires grants_file and grant_id for private network', () => {
  const missingGrant = validatePlaygroundConfig({
    projectName: 'corp-internal',
    environment: 'staging',
    domains: [],
    cidrs: ['10.20.0.0/24'],
    network: 'private',
    activity: 'baseline',
    modules: ['dns', 'tls'],
    resolver: '',
    failOn: 'high',
  });
  assert.equal(missingGrant.length, 1);
  assert.equal(missingGrant[0].field, 'authorization');
  assert.equal(missingGrant[0].exitCode, 3);

  const withGrant = {
    projectName: 'corp-internal',
    environment: 'staging',
    domains: [],
    cidrs: ['10.20.0.0/24'],
    network: 'private' as const,
    activity: 'baseline' as const,
    modules: ['dns', 'tls'],
    resolver: '',
    failOn: 'high',
    grantsFile: './grants.yaml',
    grantId: 'GR-2026-001',
  };
  assert.deepEqual(validatePlaygroundConfig(withGrant), []);
  assert.match(buildPlaygroundYaml(withGrant), /grant_id: GR-2026-001/);
});
