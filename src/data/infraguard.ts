export interface PackageStat {
  name: string;
  path: string;
  coverage: number;
  networkAccess: 'None' | 'Planned (M1-C)';
  responsibility: string;
  controls: string[];
  status: 'implemented' | 'planned';
}

export interface PipelineNode {
  id: string;
  title: string;
  pkg: string;
  boundary: string;
  summary: string;
  status: 'm1a' | 'planned';
  milestone: string;
  controls: string[];
  details: string[];
}

export interface ConfigScenario {
  id: string;
  label: string;
  badge: string;
  exitCode: number;
  exitKind: 'ok' | 'invalid' | 'unauthorized' | 'unmet';
  stageBlocked: string;
  envPrefix?: string;
  yaml: string;
  stdout: string[];
  stderr: string[];
  explanation: string;
}

export interface ExitCodeInfo {
  code: number;
  name: string;
  activeInM1A: boolean;
  meaning: string;
  precedence: string;
}

export interface MilestoneItem {
  id: string;
  title: string;
  status: 'complete' | 'current' | 'upcoming';
  summary: string;
  deliverables: string[];
}

export const RELEASE_META = {
  name: 'InfraGuard',
  milestone: 'M1-A (Pre-Release)',
  commit: 'cb0ae32',
  revisionFull: '8c355c4a017f9eaed5a88dd887df4efee11725f6',
  goVersion: '1.27.4',
  license: 'Apache-2.0',
  repoUrl: 'https://github.com/umairmd385/infraguard',
  modulePath: 'example.invalid/infraguard',
  binaryFilename: 'infraguard-m1a-linux-amd64',
  binarySize: '4.1 MiB',
  binarySha256: 'c66b3701d208560bfa29b304764872fae7b860253997c6a8a735d00739c4620b',
  exampleSha256: '25391d2a1ee9559477c65da097f525aac736685a8ddb9468a95c76787d7d26d7',
  kernelMin: 'Linux 5.6+ (openat2 + renameat2)',
};

export const PACKAGE_STATS: PackageStat[] = [
  {
    name: 'netaddr',
    path: 'internal/netaddr',
    coverage: 100.0,
    networkAccess: 'None',
    responsibility:
      'Pure address classification & resolver parsing. Blocks cloud metadata endpoints, transition IPv6 forms (NAT64, 6to4, Teredo, ISATAP), and port 853 without importing net.',
    controls: ['S05', 'ADR-0010', 'O-9'],
    status: 'implemented',
  },
  {
    name: 'output',
    path: 'internal/output',
    coverage: 100.0,
    networkAccess: 'None',
    responsibility:
      'Single writer for stdout/stderr. Strips control/bidi chars, masks private keys, tokens, cookies, credentials, and URL userinfo, and caps lines at 1,024 bytes.',
    controls: ['S11', 'T10', 'T11'],
    status: 'implemented',
  },
  {
    name: 'config',
    path: 'internal/config',
    coverage: 97.0,
    networkAccess: 'None',
    responsibility:
      'Strict single-document YAML parser (rejects anchors, aliases, tags, directives, nulls, duplicate keys, type coercion) with structural limits and schema validation.',
    controls: ['S13', 'S17', 'ADR-0005'],
    status: 'implemented',
  },
  {
    name: 'hostname',
    path: 'internal/hostname',
    coverage: 96.4,
    networkAccess: 'None',
    responsibility:
      'Canonicalizes hostnames via IDNA lookup rules, strips a single trailing dot, rejects raw IPs, legacy inet_aton integers/hex, and all-numeric final labels.',
    controls: ['S02', 'T01'],
    status: 'implemented',
  },
  {
    name: 'cli',
    path: 'internal/cli',
    coverage: 94.7,
    networkAccess: 'None',
    responsibility:
      'Implements version, validate, doctor, and help. Enforces deterministic exit-code precedence, recovers goroutine panics to Exit 1 without leaking values, and flags short writes.',
    controls: ['S09', 'S11', 'T30'],
    status: 'implemented',
  },
  {
    name: 'safefile',
    path: 'internal/safefile',
    coverage: 87.3,
    networkAccess: 'None',
    responsibility:
      'Descriptor-held traversal from / via openat2 (RESOLVE_NO_SYMLINKS). Refuses .., symlinks, hard links > 1, group/world-writable files or parent directories.',
    controls: ['S12', 'T23', 'ADR-0007', 'ADR-0012'],
    status: 'implemented',
  },
  {
    name: 'platform',
    path: 'internal/platform',
    coverage: 85.7,
    networkAccess: 'None',
    responsibility:
      'Probes Linux 5.6+ kernel security primitives (openat2, renameat2 RENAME_NOREPLACE, file mode semantics) and refuses startup if GODEBUG, SSL_CERT_FILE, or SSL_CERT_DIR is set.',
    controls: ['S09', 'T30', 'T33', 'ADR-0009'],
    status: 'implemented',
  },
];

export const PIPELINE_NODES: PipelineNode[] = [
  {
    id: 'platform',
    title: 'Host & Env Gate',
    pkg: 'internal/platform',
    boundary: 'B7 · OS & Env',
    summary: 'Refuses hostile TLS/runtime env vars and probes kernel primitives before reading any file.',
    status: 'm1a',
    milestone: 'M1-A (Active)',
    controls: ['T30', 'T33', 'ADR-0009'],
    details: [
      'Refuses startup (Exit 6) if GODEBUG, SSL_CERT_FILE, or SSL_CERT_DIR is set',
      'Enforces linux/amd64 or linux/arm64 for file validation and doctor',
      'Probes openat2(RESOLVE_NO_SYMLINKS), renameat2(RENAME_NOREPLACE), and mode 0600 semantics',
    ],
  },
  {
    id: 'safefile',
    title: 'Trusted File Chain',
    pkg: 'internal/safefile',
    boundary: 'B1 · Operator Files',
    summary: 'Walks from / holding directory file descriptors with RESOLVE_NO_SYMLINKS.',
    status: 'm1a',
    milestone: 'M1-A (Active)',
    controls: ['T23', 'ADR-0007', 'ADR-0012'],
    details: [
      'Rejects .. components before path resolution; never calls filepath.Clean or Abs',
      'Requires every directory from / down to belong to euid or root with no 0o022 write bits',
      'Verifies regular file, Nlink == 1, size <= 256 KiB, and non-writable permissions',
    ],
  },
  {
    id: 'config',
    title: 'Strict YAML & Scope',
    pkg: 'internal/config + hostname + netaddr',
    boundary: 'B1 · Untrusted Config',
    summary: 'Parses strict YAML without anchors, tags, or coercion; canonicalizes scope and resolver.',
    status: 'm1a',
    milestone: 'M1-A (Active)',
    controls: ['S02', 'S13', 'S17', 'ADR-0005', 'ADR-0010'],
    details: [
      'Bounded to 256 KiB, depth 10, 1,000 collection items, 10,000 nodes, 4 KiB scalar',
      'Canonicalizes domains via IDNA and rejects inet_aton forms & duplicates',
      'Blocks cloud metadata endpoints (169.254.169.254, fd00:ec2::254, 168.63.129.16, etc.)',
    ],
  },
  {
    id: 'authz',
    title: 'Authz & Snapshot',
    pkg: 'internal/authz',
    boundary: 'B1 · Grants & Watch',
    summary: 'Builds an immutable execution Snapshot from grants, approval docs, and live file watches.',
    status: 'planned',
    milestone: 'M1-B',
    controls: ['S01', 'S14', 'T21', 'T22', 'ADR-0006'],
    details: [
      'Verifies time-bounded grants (not_before / not_after), approval PDF SHA-256, and scope subsets',
      'Watches config/grants for mid-run revocation or clock rollback; cancels running ops',
      'Provides `infraguard plan` to inspect effective config and targets with zero traffic',
    ],
  },
  {
    id: 'netguard',
    title: 'NetGuard Handles',
    pkg: 'internal/netguard',
    boundary: 'B2 / B3 · Network',
    summary: 'Single network package in the entire codebase. Issues scoped, time-bound Handles.',
    status: 'planned',
    milestone: 'M1-C',
    controls: ['S01', 'S03', 'S04', 'S07', 'ADR-0011'],
    details: [
      'DNS rebinding protection: resolves, validates all IPs, pins, and re-checks at dial',
      'Enforces global & per-target token buckets (TCP, HTTP, DNS) and HTTP/1.1 non-reuse',
      'Separates authorization check from destination policy (public unicast vs granted private CIDRs)',
    ],
  },
  {
    id: 'output',
    title: 'Redacted Output Sink',
    pkg: 'internal/output',
    boundary: 'B5 · Disk & Terminal',
    summary: 'Every line written to stdout/stderr passes through control-char stripping, redaction, and length bounds.',
    status: 'm1a',
    milestone: 'M1-A (Active)',
    controls: ['S11', 'T10', 'T11'],
    details: [
      'Masks PEM private keys, Bearer/Basic auth headers, cookies, AWS AKIA/ASIA keys, and URL passwords',
      'Replaces terminal escape sequences and Unicode bidi format chars with spaces',
      'Truncates safely on UTF-8 rune boundaries at 1,024 bytes; short writes fail with Exit 1',
    ],
  },
];

export const CONFIG_SCENARIOS: ConfigScenario[] = [
  {
    id: 'valid-baseline',
    label: 'Valid Baseline (Public)',
    badge: 'EXIT 0 · VALID',
    exitCode: 0,
    exitKind: 'ok',
    stageBlocked: 'All M1-A checks passed',
    yaml: `version: 1
project:
  name: example-audit
  environment: production
scope:
  domains:
    - example.com
assessment:
  activity: baseline
  network: public
  modules: [dns, email, tls, http]`,
    stdout: [
      'configuration valid: activity=baseline network=public domains=1 cidrs=0 modules=dns,email,tls,http',
      'Checked: syntax, schema, limits and the form of names and addresses.',
      'Not checked: grants, system resolver, DNS, reachability, destination policy.',
      'No assessment was performed; this build cannot perform one.',
    ],
    stderr: [],
    explanation:
      'Passes safefile descriptor walk, strict YAML check, IDNA domain canonicalization, module validation, and output directory trust check. Notice InfraGuard explicitly states what was NOT checked.',
  },
  {
    id: 'unknown-key',
    label: 'Typo / Unknown Key',
    badge: 'EXIT 2 · INVALID',
    exitCode: 2,
    exitKind: 'invalid',
    stageBlocked: 'config/decode.go · asObject()',
    yaml: `version: 1
project:
  name: example-audit
  environment: production
scope:
  domains: [example.com]
assessment:
  activity: baseline
  networks: public   # <-- typo!
  modules: [dns, tls]`,
    stdout: [],
    stderr: ['assessment: line 9: unknown key "networks"'],
    explanation:
      'Fail-closed schema decoding rejects any unknown key immediately. Only safe snake_case key names matching ^[a-z][a-z_]{0,39}$ are echoed; secret-like keys are masked as "unknown key".',
  },
  {
    id: 'missing-grant',
    label: 'Private Network (No Grant)',
    badge: 'EXIT 3 · UNAUTHORIZED',
    exitCode: 3,
    exitKind: 'unauthorized',
    stageBlocked: 'config/config.go · authorization()',
    yaml: `version: 1
project:
  name: corp-internal
  environment: staging
scope:
  cidrs: [10.20.0.0/24]
assessment:
  activity: baseline
  network: private
  modules: [dns, tls]`,
    stdout: [],
    stderr: ['authorization: a grant is required for this network'],
    explanation:
      'Private network assessments require explicit authorization.grants_file and grant_id. Grant verification arrives in M1-B, so private targets fail closed with Exit 3.',
  },
  {
    id: 'cloud-metadata',
    label: 'Blocked Metadata Resolver',
    badge: 'EXIT 2 · POLICY BLOCK',
    exitCode: 2,
    exitKind: 'invalid',
    stageBlocked: 'netaddr.ParseResolver()',
    yaml: `version: 1
project:
  name: cloud-audit
  environment: production
scope:
  domains: [app.example.com]
assessment:
  activity: baseline
  network: public
  modules: [dns]
dns:
  resolver: "169.254.169.254"`,
    stdout: [],
    stderr: ['dns.resolver: line 12: address is a blocked cloud endpoint'],
    explanation:
      'Cloud metadata endpoints (AWS/GCP/Azure/Alibaba IMDS) are unconditionally denylisted—even as DNS resolvers—to eliminate SSRF vectors before any network code even exists.',
  },
  {
    id: 'hostile-env',
    label: 'Hostile SSL_CERT_FILE Env',
    badge: 'EXIT 6 · HOST UNMET',
    exitCode: 6,
    exitKind: 'unmet',
    stageBlocked: 'platform.CheckEnv()',
    envPrefix: 'SSL_CERT_FILE=/tmp/custom-ca.pem ',
    yaml: `# Never even opened or parsed!
# Startup aborts at boundary B7 before file I/O.`,
    stdout: [],
    stderr: ['refusing to start: environment variable SSL_CERT_FILE must not be set'],
    explanation:
      'Boundary B7 refuses GODEBUG, SSL_CERT_FILE, and SSL_CERT_DIR before reading any configuration file, preventing silent trust-root or TLS behavior tampering (and never echoes the variable value).',
  },
];

export const EXIT_CODES: ExitCodeInfo[] = [
  {
    code: 0,
    name: 'OK',
    activeInM1A: true,
    meaning: 'Command succeeded (or in M1-D+: execution complete, coverage sufficient, nothing >= fail_on). Does NOT mean secure.',
    precedence: 'Final outcome',
  },
  {
    code: 1,
    name: 'Internal Error',
    activeInM1A: true,
    meaning: 'Recovered goroutine panic or output sink write/short-write failure.',
    precedence: 'Panic / write failure',
  },
  {
    code: 2,
    name: 'Invalid Config / Usage',
    activeInM1A: true,
    meaning: 'Bad CLI flags, strict YAML rejection, schema violation, resource cap exceeded, or unsafe config file path.',
    precedence: '1st (CLI args) / 3rd (Config)',
  },
  {
    code: 3,
    name: 'Authorization Refused',
    activeInM1A: true,
    meaning: 'Missing or unverified grant for private network, or scope/control proof violation prior to target contact.',
    precedence: '4th (after valid config)',
  },
  {
    code: 4,
    name: 'Execution Incomplete',
    activeInM1A: false,
    meaning: 'Run cancelled, grant revoked mid-run, clock rollback detected, or runtime budget exhausted.',
    precedence: 'Post-run (M1-D+)',
  },
  {
    code: 5,
    name: 'Policy Threshold Hit',
    activeInM1A: false,
    meaning: 'Confirmed findings at or above policy.fail_on with required minimum confidence.',
    precedence: 'Post-run (M1-D+)',
  },
  {
    code: 6,
    name: 'Requirement Unmet',
    activeInM1A: true,
    meaning: 'Refused environment variable (GODEBUG/SSL_CERT_*), unsupported OS/arch, or failed kernel probe (openat2/renameat2).',
    precedence: '2nd (Startup) / 5th (Doctor)',
  },
  {
    code: 7,
    name: 'Coverage Insufficient',
    activeInM1A: false,
    meaning: 'Execution completed, but conclusive check ratio fell below policy.min_conclusive_ratio (default 0.8).',
    precedence: 'Post-run (M1-D+)',
  },
];

export const RESOURCE_LIMITS = [
  { label: 'Config / Grants File', value: '256 KiB', scope: 'Fixed hard cap (Exit 2)' },
  { label: 'YAML Nesting Depth', value: '10 levels', scope: 'Fixed structural limit' },
  { label: 'YAML Total Nodes', value: '10,000', scope: '1,000 max per collection' },
  { label: 'YAML Scalar Length', value: '4 KiB', scope: 'Fixed per value' },
  { label: 'Output Line Bound', value: '1,024 B', scope: 'UTF-8 safe truncation' },
  { label: 'Targets Per Run', value: '100 / 1,000', scope: 'Default / configurable max' },
  { label: 'Public CIDR Ceiling', value: '/24 or /120', scope: 'IPv4 / IPv6 public cap' },
  { label: 'Run Timeout Cap', value: '15m / 4h', scope: 'Default / max duration' },
];

export const MILESTONES: MilestoneItem[] = [
  {
    id: 'M0',
    title: 'Design & Threat Model',
    status: 'complete',
    summary: 'Accepted architecture, ADRs 0001–0012, Safety Contract S01–S20, Threat Model T01–T35.',
    deliverables: ['12 ADRs', 'Safety Contract', 'Capability Matrix'],
  },
  {
    id: 'M1-A',
    title: 'CLI, Safe I/O & Strict Config',
    status: 'complete',
    summary: 'Accepted foundation. Implements version, validate, doctor, help, openat2 chain trust, and output redaction.',
    deliverables: ['53 unit tests + 26.8M fuzz runs', 'govulncheck clean', 'Zero net / os/exec imports'],
  },
  {
    id: 'M1-B',
    title: 'Scope, Grants & Plan',
    status: 'complete',
    summary: 'Accepted authorization layer: canonical scope, explicit grant validation, immutable run Snapshots, and `infraguard plan`.',
    deliverables: ['infraguard plan', 'Immutable Snapshot', 'Grant verification'],
  },
  {
    id: 'M1-E',
    title: 'Secure Storage & Audit Ledger',
    status: 'current',
    summary: 'M1-E-R1 candidate in qualification. Descriptor-relative storage and hash-chained tamper-evident audit ledger (library only).',
    deliverables: ['Audit ledger library', 'Descriptor-relative store', 'Crash-consistency checks'],
  },
  {
    id: 'M1-C / M1-D / M1-Q',
    title: 'NetGuard, Supervisor & Integration',
    status: 'upcoming',
    summary: 'Guarded native network layer (DNS pinning, destination policy, rate budgets), execution supervisor, and packet-capture qualification.',
    deliverables: ['netguard Handles', 'Supervisor & deadlines', 'Integrated qualification'],
  },
  {
    id: 'M2',
    title: 'Baseline Assessment Modules',
    status: 'upcoming',
    summary: 'Native read-only checks for DNS (CAA/DNSSEC), Email (SPF/DMARC/DKIM), TLS chains, and HTTP GET / headers.',
    deliverables: ['First preview release', 'Zero credentials required'],
  },
  {
    id: 'M3 – M6',
    title: 'Sandboxed Adapters, Correlation & Diff',
    status: 'upcoming',
    summary: 'Qualified Linux sandboxes for passive/active tools, offline repo secret scans, finding correlation, and regression diffing.',
    deliverables: ['Sandboxed adapters', 'Finding correlation', 'infraguard diff'],
  },
  {
    id: 'M7 – M10',
    title: 'Cloud, K8s & Release Signing',
    status: 'upcoming',
    summary: 'Read-only AWS, Kubernetes, and Docker/host modules plus signed releases, SBOM, and external audit anchoring.',
    deliverables: ['Cloud/K8s modules', 'SBOM & signatures'],
  },
];

export const BLOCKED_CLOUD_ENDPOINTS = [
  '169.254.169.254',
  '169.254.170.2',
  '169.254.170.23',
  'fd00:ec2::254',
  'fd00:ec2::23',
  'fd20:ce::254',
  '100.100.100.200',
  '168.63.129.16',
];
