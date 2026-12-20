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
  activity: string;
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

const SAFE_YAML_TOKEN = /^[A-Za-z0-9._:/-]+$/;

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

function stripControlChars(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    out += code < 0x20 || code === 0x7f ? ' ' : value[i];
  }
  return out.trim();
}

/** Detects newlines, control chars, YAML directives, anchors, aliases, or tags. */
export function hasUnsafeYamlChars(value: string): boolean {
  if (hasControlChar(value)) return true;
  if (/^\s*(---|&&|\.\.\.|[%&*!#])/.test(value)) return true;
  if (/[&*!#]/.test(value)) return true;
  return false;
}

/** Strips control characters and quotes non-trivial scalars safely for YAML v1. */
export function formatYamlScalar(value: string): string {
  const sanitized = stripControlChars(value);
  if (SAFE_YAML_TOKEN.test(sanitized)) {
    return sanitized;
  }
  return JSON.stringify(sanitized);
}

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

/** Validates domain labels (ASCII/Unicode IDN shape without spaces, schemes, ports, or raw IPv4). */
export function isValidDomainInput(domain: string): boolean {
  if (!domain || domain.length > 253) return false;
  if (hasUnsafeYamlChars(domain)) return false;
  if (/[ %@:/\\[\]*_?#"'`]/.test(domain)) return false;
  if (/^\d+$/.test(domain)) return false;
  // Reject dotted IPv4 literals in scope.domains
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(domain)) return false;

  const trimmed = domain.endsWith('.') ? domain.slice(0, -1) : domain;
  if (!trimmed) return false;
  const labels = trimmed.split('.');
  if (labels.some((l) => l.length === 0 || l.length > 63 || l.startsWith('-') || l.endsWith('-'))) {
    return false;
  }
  const lastLabel = labels[labels.length - 1];
  if (/^\d+$/.test(lastLabel)) return false;
  return true;
}

export interface PlaygroundValidationOptions {
  allowM10Preview?: boolean;
}

const CLI_ACTIVITIES = [
  'baseline',
  'passive',
  'active',
  'repository',
  'cloud',
  'kubernetes',
  'host',
  'internal',
] as const;

/** Educational client-side pre-check mirroring core YAML v1 schema rules. */
export function validatePlaygroundConfig(
  input: PlaygroundConfigInput,
  options?: PlaygroundValidationOptions
): PlaygroundValidationError[] {
  const errs: PlaygroundValidationError[] = [];
  const allowFullCli = options?.allowM10Preview ?? true;

  if (hasUnsafeYamlChars(input.projectName) || !/^[a-z0-9-]{1,64}$/.test(input.projectName)) {
    errs.push({
      field: 'project.name',
      message: 'must match [a-z0-9-]{1,64} without control characters',
      exitCode: 2,
    });
  }
  if (
    hasUnsafeYamlChars(input.environment) ||
    !input.environment.trim() ||
    input.environment.length > 64
  ) {
    errs.push({
      field: 'project.environment',
      message: 'must be 1 to 64 safe characters without newlines or YAML directives',
      exitCode: 2,
    });
  }
  if (!allowFullCli && input.activity !== 'baseline') {
    errs.push({
      field: 'assessment.activity',
      message: `activity "${input.activity}" is not available in this build (only baseline is implemented)`,
      exitCode: 2,
    });
  } else if (
    allowFullCli &&
    !(CLI_ACTIVITIES as readonly string[]).includes(input.activity)
  ) {
    errs.push({
      field: 'assessment.activity',
      message: `activity "${input.activity}" must be one of baseline, passive, active, repository, cloud, kubernetes, host, or internal`,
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
  if (input.domains.length + input.cidrs.length > 100) {
    errs.push({
      field: 'scope',
      message: 'exceeds default max_targets limit (100)',
      exitCode: 2,
    });
  }
  for (const d of input.domains) {
    if (!isValidDomainInput(d)) {
      errs.push({
        field: 'scope.domains',
        message: `invalid hostname form (${d.slice(0, 40)})`,
        exitCode: 2,
      });
      break;
    }
  }
  for (const c of input.cidrs) {
    if (hasUnsafeYamlChars(c) || !isValidCidr(c)) {
      errs.push({
        field: 'scope.cidrs',
        message: `invalid CIDR notation (${c.slice(0, 40)})`,
        exitCode: 2,
      });
      break;
    }
  }
  if (input.resolver.trim() !== '') {
    const trimmed = input.resolver.trim();
    if (hasUnsafeYamlChars(trimmed) || trimmed.length > 128) {
      errs.push({
        field: 'dns.resolver',
        message: 'contains unsafe or oversized characters',
        exitCode: 2,
      });
    } else {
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
  }
  const needsExplicitGrant =
    input.network === 'private' ||
    (allowFullCli &&
      ['active', 'repository', 'internal', 'cloud', 'kubernetes'].includes(input.activity));

  if (needsExplicitGrant) {
    const gf = input.grantsFile?.trim() ?? '';
    const gid = input.grantId?.trim() ?? '';
    if (!gf || !gid || hasUnsafeYamlChars(gf) || hasUnsafeYamlChars(gid) || gf.includes('..')) {
      errs.push({
        field: 'authorization',
        message:
          'elevated activity or private network requires safe grants_file (no "..") and grant_id (exits 3 without valid grant)',
        exitCode: 3,
      });
    }
  }

  return errs;
}

/** Generates strict YAML v1 text from playground inputs with safe scalar quoting. */
export function buildPlaygroundYaml(input: PlaygroundConfigInput): string {
  const safeName = /^[a-z0-9-]{1,64}$/.test(input.projectName) ? input.projectName : 'example-audit';
  const lines = [
    'version: 1',
    'project:',
    `  name: ${safeName}`,
    `  environment: ${formatYamlScalar(input.environment || 'production')}`,
    'scope:',
  ];
  if (input.domains.length > 0) {
    lines.push('  domains:');
    input.domains.forEach((d) => lines.push(`    - ${formatYamlScalar(d)}`));
  }
  if (input.cidrs.length > 0) {
    lines.push('  cidrs:');
    input.cidrs.forEach((c) => lines.push(`    - ${formatYamlScalar(c)}`));
  }
  lines.push('assessment:');
  lines.push(`  activity: ${formatYamlScalar(input.activity || 'baseline')}`);
  lines.push(`  network: ${input.network}`);
  lines.push(`  modules: [${input.modules.map(formatYamlScalar).join(', ')}]`);
  const grantsFileVal = input.grantsFile?.trim() ?? '';
  const grantIdVal = input.grantId?.trim() ?? '';
  const includeGrantScope =
    input.network === 'private' || ['active', 'repository', 'internal'].includes(input.activity);
  if (includeGrantScope && grantsFileVal && grantIdVal) {
    lines.push('authorization:');
    lines.push(`  grants_file: ${formatYamlScalar(grantsFileVal)}`);
    lines.push(`  grant_id: ${formatYamlScalar(grantIdVal)}`);
  }
  if (input.resolver.trim()) {
    lines.push('dns:');
    lines.push(`  resolver: ${JSON.stringify(stripControlChars(input.resolver))}`);
  }
  if (input.failOn !== 'high') {
    lines.push('policy:');
    lines.push(`  fail_on: ${formatYamlScalar(input.failOn)}`);
  }
  return lines.join('\n') + '\n';
}
