export interface PlaygroundValidationError {
  field: string;
  message: string;
  exitCode: number;
}

export interface PlaygroundConfigInput {
  projectName: string;
  environment: string;
  domains: string[];
  cidrs: string[];
  network: 'public' | 'private';
  activity: 'baseline';
  modules: string[];
  resolver: string;
  failOn: string;
  grantsFile?: string;
  grantId?: string;
}

const BLOCKED_RESOLVER_HOSTS = [
  '169.254.169.254',
  '169.254.170.2',
  '169.254.170.23',
  'fd00:ec2::254',
  'fd00:ec2::23',
  'fd20:ce::254',
  '100.100.100.200',
  '168.63.129.16',
];

/** Validates basic IPv4 and IPv6 CIDR notation without host network calls. */
export function isValidCidr(cidr: string): boolean {
  const parts = cidr.split('/');
  if (parts.length !== 2) return false;
  const [ip, prefixStr] = parts;
  if (!/^\d+$/.test(prefixStr)) return false;
  const prefix = Number(prefixStr);

  const v4Octets = ip.split('.');
  if (v4Octets.length === 4) {
    const validOctets = v4Octets.every(
      (o) => /^\d{1,3}$/.test(o) && Number(o) >= 0 && Number(o) <= 255
    );
    return validOctets && prefix >= 0 && prefix <= 32;
  }

  if (ip.includes(':') && /^[0-9a-fA-F:]+$/.test(ip)) {
    return prefix >= 0 && prefix <= 128;
  }

  return false;
}

/** Educational client-side pre-check mirroring core YAML v1 schema rules. */
export function validatePlaygroundConfig(input: PlaygroundConfigInput): PlaygroundValidationError[] {
  const errs: PlaygroundValidationError[] = [];

  if (!/^[a-z0-9-]{1,64}$/.test(input.projectName)) {
    errs.push({
      field: 'project.name',
      message: 'must match [a-z0-9-]{1,64}',
      exitCode: 2,
    });
  }
  if (!input.environment.trim() || input.environment.length > 64) {
    errs.push({
      field: 'project.environment',
      message: 'must be 1 to 64 characters',
      exitCode: 2,
    });
  }
  if (input.modules.length === 0) {
    errs.push({
      field: 'assessment.modules',
      message: 'must list at least one module (empty list means none)',
      exitCode: 2,
    });
  }
  if (input.domains.length + input.cidrs.length === 0) {
    errs.push({
      field: 'scope',
      message: 'needs at least one domain or CIDR',
      exitCode: 2,
    });
  }
  for (const d of input.domains) {
    if (/[ %@:/\\[\]*_?#]/.test(d) || /^\d+$/.test(d)) {
      errs.push({
        field: 'scope.domains',
        message: `invalid hostname form (${d})`,
        exitCode: 2,
      });
    }
  }
  for (const c of input.cidrs) {
    if (!isValidCidr(c)) {
      errs.push({
        field: 'scope.cidrs',
        message: `invalid CIDR notation (${c})`,
        exitCode: 2,
      });
    }
  }
  if (input.resolver.trim() !== '') {
    const trimmed = input.resolver.trim();
    const hostOnly = trimmed.replace(/^\[|\]$/g, '').split(':')[0];
    if (BLOCKED_RESOLVER_HOSTS.includes(hostOnly)) {
      errs.push({
        field: 'dns.resolver',
        message: 'address is a blocked cloud endpoint',
        exitCode: 2,
      });
    }
    if (trimmed.endsWith(':853')) {
      errs.push({
        field: 'dns.resolver',
        message: 'port must be 1-65535 and not 853',
        exitCode: 2,
      });
    }
    if (/[a-zA-Z]/.test(hostOnly) && !hostOnly.includes(':')) {
      errs.push({
        field: 'dns.resolver',
        message: 'must be a literal IP address, optionally with a port',
        exitCode: 2,
      });
    }
  }
  if (input.network === 'private' && (!input.grantsFile?.trim() || !input.grantId?.trim())) {
    errs.push({
      field: 'authorization',
      message: 'private network requires grants_file and grant_id (exits 3 without valid grant)',
      exitCode: 3,
    });
  }

  return errs;
}

/** Generates strict YAML v1 text from playground inputs. */
export function buildPlaygroundYaml(input: PlaygroundConfigInput): string {
  const lines = [
    'version: 1',
    'project:',
    `  name: ${input.projectName || 'example-audit'}`,
    `  environment: ${input.environment || 'production'}`,
    'scope:',
  ];
  if (input.domains.length > 0) {
    lines.push('  domains:');
    input.domains.forEach((d) => lines.push(`    - ${d}`));
  }
  if (input.cidrs.length > 0) {
    lines.push('  cidrs:');
    input.cidrs.forEach((c) => lines.push(`    - ${c}`));
  }
  lines.push('assessment:');
  lines.push(`  activity: ${input.activity}`);
  lines.push(`  network: ${input.network}`);
  lines.push(`  modules: [${input.modules.join(', ')}]`);
  if (input.network === 'private' && input.grantsFile?.trim() && input.grantId?.trim()) {
    lines.push('authorization:');
    lines.push(`  grants_file: ${input.grantsFile.trim()}`);
    lines.push(`  grant_id: ${input.grantId.trim()}`);
  }
  if (input.resolver.trim()) {
    lines.push('dns:');
    lines.push(`  resolver: "${input.resolver.trim()}"`);
  }
  if (input.failOn !== 'high') {
    lines.push('policy:');
    lines.push(`  fail_on: ${input.failOn}`);
  }
  return lines.join('\n') + '\n';
}
