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
  status: 'implemented' | 'library' | 'planned';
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
  status: 'accepted' | 'current' | 'planned';
  statusLabel: string;
  summary: string;
  deliverables: string[];
}

export interface InfraCategory {
  id: string;
  name: string;
  authTier: 'External (Scope Only)' | 'External / Active Grant' | 'Internal (Read-Only Identity)' | 'Repository (Repo Policy)';
  milestone: string;
  summary: string;
  capabilities: string[];
  approach: string;
}

export interface CandidateIntegration {
  domain: string;
  tools: string;
  milestone: string;
  status: 'Planned evaluation' | 'Planned native module';
  notes: string;
}

export const PRODUCT_STATUS = {
  releaseStage: 'pre-release',
  currentMilestone: 'M1-E-R1',
  acceptedMilestones: ['M0', 'M1-A', 'M1-B'] as const,
  libraryQualificationStatus: 'CI green (amd64/arm64); pending independent qualification acceptance',
  independentAcceptance: {
    M0: true,
    'M1-A': true,
    'M1-B': true,
    'M1-E-R1': false,
  },
  productionReady: false,
  implementedCommands: ['version', 'validate', 'plan', 'doctor', 'help'] as const,
  capabilities: {
    configurationValidation: true,
    authorization: true,
    offlinePlanning: true,
    hostCompatibilityChecks: true,
    storageAndAuditLibraries: true,
    networkAssessment: false,
    externalScannerExecution: false,
    awsAssessment: false,
    kubernetesAssessment: false,
    automaticRemediation: false,
  },
  supportedPlatforms: {
    linuxAmd64: 'CI green · M1-A binary snapshot available (unsigned)',
    linuxArm64: 'CI green · source build only (qualification pending)',
    macOsWindows: 'Compile-only (`version` and `help`; Exit 6 otherwise)',
  },
} as const;

export const RELEASE_META = {
  name: 'InfraGuard',
  currentMilestone: `${PRODUCT_STATUS.currentMilestone} (Pre-Release)`,
  snapshotMilestone: 'M1-A (Bundled Binary Snapshot)',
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
} as const;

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
      'Implements version, validate, plan, doctor, and help. Enforces deterministic exit-code precedence, recovers goroutine panics to Exit 1 without leaking values, and flags short writes.',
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
    title: 'Configuration, CLI & Host Gate',
    pkg: 'internal/platform + safefile + config + cli',
    boundary: 'B7 & B1 · Host & Input',
    summary:
      'Refuses hostile TLS/runtime env vars, walks trusted paths via openat2, and parses strict YAML v1 with zero type coercion.',
    status: 'implemented',
    milestone: 'M1-A (Accepted)',
    controls: ['T23', 'T30', 'ADR-0005', 'ADR-0012'],
    details: [
      'Refuses startup (Exit 6) if GODEBUG, SSL_CERT_FILE, or SSL_CERT_DIR is set',
      'Holds directory FDs from / with RESOLVE_NO_SYMLINKS and verifies Nlink == 1',
      'Parses strict YAML bounded to 256 KiB, depth 10, 10,000 nodes, 4 KiB scalar',
      'Exposes `version`, `validate`, `plan`, `doctor`, and `help` with redacted `output.Sink`',
    ],
  },
  {
    id: 'authz',
    title: 'Activity & Network Authorization',
    pkg: 'internal/authz + internal/planner',
    boundary: 'B1 · Grants & Scope Policy',
    summary:
      'Separates authorization from configuration. Validates baseline scope, private grants, approval document SHA-256 digests, and time windows.',
    status: 'implemented',
    milestone: 'M1-B (Accepted)',
    controls: ['S01', 'S14', 'T21', 'ADR-0006'],
    details: [
      'Public baseline relies on declared canonical scope; private baseline requires an explicit grant',
      'Verifies `not_before`/`not_after` RFC3339 timestamps, revocation flag, and scope subset rules',
      'Provides `infraguard plan` to inspect effective targets, rate limits, and exclusions with zero traffic',
    ],
  },
  {
    id: 'snapshot',
    title: 'Immutable Authorization Run',
    pkg: 'internal/authz (Run / Watch)',
    boundary: 'B1 · Execution Binding',
    summary:
      'Every run binds to an immutable authorization state (`authz.Run`) watched continuously for expiry, file mutation, or clock anomalies.',
    status: 'implemented',
    milestone: 'M1-B (Accepted · ADR-0013)',
    controls: ['S01', 'T22', 'ADR-0013'],
    details: [
      '`authz.Open` re-checks clock, expiry, and every SHA-256 digest before issuing a Run handle',
      '`Check()` runs before each operation and before accepting its result',
      'File change, grant revocation, expiry, or clock rollback cancels running operations permanently',
    ],
  },
  {
    id: 'storage',
    title: 'Secure Storage & Evidence Validation',
    pkg: 'internal/storage + evidence + audit',
    boundary: 'B5 · Disk & Ledger',
    summary:
      'Descriptor-relative filesystem operations, narrow redacted evidence validation, and a hash-chained tamper-evident audit ledger.',
    status: 'library',
    milestone: 'M1-E-R1 (Library · In Qualification)',
    controls: ['S11', 'S15', 'ADR-0007'],
    details: [
      'Implemented and tested as Go libraries; not yet wired into CLI commands (pending M1-D)',
      'Hash-chained per-run audit ledger detects partial modification within its threat model',
      'Validates narrow structured evidence fields with pattern/field-name redaction before persistence',
    ],
  },
  {
    id: 'netguard',
    title: 'Guarded Native Network Layer',
    pkg: 'internal/netguard',
    boundary: 'B2 / B3 · Native Network',
    summary:
      'Single network package permitted in the entire codebase. Issues scoped, time-bound Handles with DNS pinning and token buckets.',
    status: 'planned',
    milestone: 'M1-C (Planned)',
    controls: ['S03', 'S04', 'S07', 'ADR-0011'],
    details: [
      'DNS rebinding protection: resolves, validates all IPs against destination policy, pins, and re-checks at dial',
      'Enforces global & per-target TCP/HTTP/DNS rate budgets and disables HTTP/1.1 connection reuse',
      'Enforces `net` import isolation across all non-netguard packages',
    ],
  },
  {
    id: 'supervisor',
    title: 'Execution Supervisor',
    pkg: 'internal/engine (Planned)',
    boundary: 'B4 · Deadlines & Coverage',
    summary:
      'Orchestrates execution within run timeouts, tracks conclusive check coverage, and maps outcomes to deterministic exit codes.',
    status: 'planned',
    milestone: 'M1-D (Planned)',
    controls: ['S09', 'S20', 'O-8'],
    details: [
      'Enforces `policy.min_conclusive_ratio` (default 0.8) and exits 7 if coverage is insufficient',
      'Ensures partial or cancelled runs never present as complete assessments',
      'Wires authorized execution into the M1-E storage and audit ledger',
    ],
  },
  {
    id: 'native-modules',
    title: 'Native Assessment Modules',
    pkg: 'DNS · Email · TLS · HTTP',
    boundary: 'B3 · Read-Only Checks',
    summary:
      'Native read-only protocol checks executing strictly over `netguard` Handles without credentials or external binaries.',
    status: 'planned',
    milestone: 'M2 (Planned Preview)',
    controls: ['S01', 'S19', 'O-6'],
    details: [
      'DNS posture (CAA, DNSSEC, resolver checks) and Email posture (SPF, DMARC, declared DKIM selectors)',
      'TLS certificate chain validation and HTTP `GET /` security-header inspection',
      'Cloud (AWS), Kubernetes, and Docker/host modules planned separately in M7–M9',
    ],
  },
  {
    id: 'sandbox',
    title: 'External Scanner Sandbox & Adapters',
    pkg: 'Sandboxed Containment (M3-S / M4-S)',
    boundary: 'B6 · Subprocess Isolation',
    summary:
      'Independently qualified Linux sandbox boundary for optional passive/active external tools—never inheriting native `netguard` guarantees.',
    status: 'planned',
    milestone: 'M3 / M4 (Planned)',
    controls: ['ADR-0003', 'O-5'],
    details: [
      'Requires separate sandbox qualification (M3-S passive/offline, M4-S active containment)',
      'Adapters normalize candidate tool output through evidence validation and redaction',
      'Offline repository secret detection requires its own repository authorization policy',
    ],
  },
];

export const INFRA_CATEGORIES: InfraCategory[] = [
  {
    id: 'dns-domains',
    name: 'DNS and Domains',
    authTier: 'External (Scope Only)',
    milestone: 'M2 / M3',
    summary: 'External DNS posture, email authentication records, and candidate passive subdomain discovery.',
    capabilities: [
      'CAA, DNSSEC, and authoritative record checks (M2)',
      'Email posture: SPF, DMARC, and declared DKIM selectors (M2)',
      'Candidate passive subdomain enumeration (M3)',
    ],
    approach: 'Native Go checks over netguard (M2); candidate evaluation of Subfinder / Amass (M3)',
  },
  {
    id: 'public-network',
    name: 'Public Network Services',
    authTier: 'External / Active Grant',
    milestone: 'M2 / M4',
    summary: 'Controlled visibility into reachable public endpoints within strictly bounded CIDR ceilings.',
    capabilities: [
      'Authorized port & service reachability under strict packet-rate caps (M4)',
      'Candidate internet asset intelligence correlation (M3)',
      'Strict exclusion of cloud IMDS and private ranges unless explicitly granted',
    ],
    approach: 'Candidate evaluation of Nmap (M4-S sandbox) and Shodan / Censys (M3)',
  },
  {
    id: 'waf-cdn',
    name: 'WAF, CDN & Load Balancers',
    authTier: 'External (Scope Only)',
    milestone: 'M2 / M3',
    summary: 'Edge TLS termination, HTTP header posture, and edge exposure verification without bypassing protections.',
    capabilities: [
      'Edge TLS protocol & certificate chain verification (M2)',
      'HTTP response header hygiene (HSTS, CSP, frame protections) (M2)',
      'Clear distinction between CDN edge IPs and origin ownership',
    ],
    approach: 'Native TLS & HTTP GET / checks (M2); candidate evaluation of httpx (M3)',
  },
  {
    id: 'apps-apis',
    name: 'Applications & APIs',
    authTier: 'External / Active Grant',
    milestone: 'M2 / M4',
    summary: 'Read-only HTTP header baseline checks and separately authorized active web/API vulnerability probing.',
    capabilities: [
      'Baseline read-only HTTP GET / on port 443 (M2)',
      'Active web & API scanning only with explicit grant + TXT control verification (M4)',
      'Narrow structured evidence capture—no raw unbounded response body dumps',
    ],
    approach: 'Native HTTP module (M2); candidate evaluation of Nuclei & OWASP ZAP (M4)',
  },
  {
    id: 'aws',
    name: 'AWS Infrastructure',
    authTier: 'Internal (Read-Only Identity)',
    milestone: 'M7',
    summary: 'Separately authorized, read-only review of AWS IAM permissions, security groups, and public storage exposure.',
    capabilities: [
      'Overly permissive IAM policy & wildcard privilege checks',
      'Public S3/storage and network exposure posture',
      'Requires dedicated read-only cloud identity—never reachable from external discovery',
    ],
    approach: 'Native read-only AWS assessment modules (M7, planned)',
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes Clusters',
    authTier: 'Internal (Read-Only Identity)',
    milestone: 'M8',
    summary: 'Read-only inspection of cluster RBAC, privileged workloads, and ingress/network policy risks.',
    capabilities: [
      'Privileged containers, hostPath mounts, and capability escalations',
      'Excessive ClusterRole / RBAC bindings',
      'Namespace isolation and exposed service review',
    ],
    approach: 'Native read-only Kubernetes assessment modules (M8, planned)',
  },
  {
    id: 'databases-storage',
    name: 'Databases & Storage',
    authTier: 'External / Active Grant',
    milestone: 'M4 / M7',
    summary: 'Detecting unintended external database reachability and misconfigured cloud storage permissions.',
    capabilities: [
      'Unexpected public database port exposure checks under active authorization (M4)',
      'Cloud storage ACL & public bucket policy review (M7)',
      'Zero destructive writes or data exfiltration',
    ],
    approach: 'Guarded network probes (M4) + native cloud storage modules (M7)',
  },
  {
    id: 'docker-hosts',
    name: 'Docker & Hosts',
    authTier: 'Internal (Read-Only Identity)',
    milestone: 'M9',
    summary: 'Host security posture, daemon socket exposure, and container runtime hardening verification.',
    capabilities: [
      'Host sysctl, service exposure, and file permission posture',
      'Docker daemon / container privilege and mount configuration',
      'Kernel security primitive verification (`doctor` available today)',
    ],
    approach: 'Native Docker & Linux host modules (M9, planned); `doctor` probe active today',
  },
  {
    id: 'repositories',
    name: 'Source Repositories',
    authTier: 'Repository (Repo Policy)',
    milestone: 'M4',
    summary: 'Offline repository content and secret detection under a dedicated repository authorization policy.',
    capabilities: [
      'Offline detection of committed credentials, private keys, and API tokens',
      'Strict separation from private-network baseline authorization',
      'Full secret redaction before evidence validation',
    ],
    approach: 'Candidate evaluation of Gitleaks inside qualified offline sandbox (M4)',
  },
];

export const CANDIDATE_INTEGRATIONS: CandidateIntegration[] = [
  {
    domain: 'Subdomain discovery',
    tools: 'Subfinder, Amass',
    milestone: 'M3',
    status: 'Planned evaluation',
    notes: 'Requires M3-S passive sandbox qualification and S14 scope filtering.',
  },
  {
    domain: 'Internet asset intelligence',
    tools: 'Shodan, Censys',
    milestone: 'M3',
    status: 'Planned evaluation',
    notes: 'Requires explicit passive provider consent and API key env separation.',
  },
  {
    domain: 'Network discovery',
    tools: 'Nmap',
    milestone: 'M4',
    status: 'Planned evaluation',
    notes: 'Requires M4-S active containment (address, port, and packet-rate limits).',
  },
  {
    domain: 'HTTP probing',
    tools: 'httpx',
    milestone: 'M3 / M4',
    status: 'Planned evaluation',
    notes: 'Evaluated against destination policy and redirect restrictions.',
  },
  {
    domain: 'Vulnerability assessment',
    tools: 'Nuclei',
    milestone: 'M4',
    status: 'Planned evaluation',
    notes: 'Requires explicit active grant, scope CIDRs, and proof of domain control.',
  },
  {
    domain: 'Web application security',
    tools: 'OWASP ZAP',
    milestone: 'M4',
    status: 'Planned evaluation',
    notes: 'Requires M4-S active sandbox qualification and strict time budgets.',
  },
  {
    domain: 'Repository secret detection',
    tools: 'Gitleaks',
    milestone: 'M4',
    status: 'Planned evaluation',
    notes: 'Offline execution only with dedicated repository authorization policy.',
  },
  {
    domain: 'Cloud security',
    tools: 'Native AWS modules',
    milestone: 'M7',
    status: 'Planned native module',
    notes: 'Read-only AWS identity and least-privilege IAM policy.',
  },
  {
    domain: 'Kubernetes security',
    tools: 'Native Kubernetes modules',
    milestone: 'M8',
    status: 'Planned native module',
    notes: 'Read-only cluster RBAC, workload, and network posture checks.',
  },
  {
    domain: 'Container and host security',
    tools: 'Native Docker & host modules',
    milestone: 'M9',
    status: 'Planned native module',
    notes: 'Host and container runtime configuration checks.',
  },
];

export const AUTHZ_MATRIX = [
  {
    activity: 'Baseline',
    state: 'Implemented (validate & plan)',
    network: 'Public',
    requirement: 'Declared canonical scope only',
  },
  {
    activity: 'Baseline',
    state: 'Implemented (validate & plan)',
    network: 'Private',
    requirement: 'Explicit grant + approval document SHA-256',
  },
  {
    activity: 'Passive discovery',
    state: 'Planned (M3)',
    network: 'Public',
    requirement: 'Declared scope and applicable provider consent',
  },
  {
    activity: 'Active assessment',
    state: 'Planned (M4)',
    network: 'Public',
    requirement: 'Explicit grant and DNS TXT authorization proof',
  },
  {
    activity: 'Active assessment',
    state: 'Planned (M4)',
    network: 'Private',
    requirement: 'Explicit grant and applicable authorization proof',
  },
  {
    activity: 'Repository assessment',
    state: 'Planned (M4)',
    network: 'Offline',
    requirement: 'Explicit repository authorization policy',
  },
  {
    activity: 'AWS assessment',
    state: 'Planned (M7)',
    network: 'Cloud account',
    requirement: 'Read-only identity and authorization policy',
  },
  {
    activity: 'Kubernetes assessment',
    state: 'Planned (M8)',
    network: 'Cluster',
    requirement: 'Read-only identity and authorization policy',
  },
] as const;

export const USE_CASES = [
  {
    role: 'DevOps / Platform Engineer',
    scenario: 'Pre-release configuration & exposure verification',
    benefit:
      'Validate target scope, exclusions, and rate budgets with `validate` and `plan` before deployments, and eventually run baseline checks before release.',
  },
  {
    role: 'Site Reliability Engineer',
    scenario: 'Guardrail-driven reliability & TLS/DNS posture',
    benefit:
      'Enforce strict timeout budgets, per-target rate ceilings, and deterministic CI exit codes without unbounded scanning.',
  },
  {
    role: 'Cloud Engineer',
    scenario: 'Read-only AWS IAM & exposure audits (M7)',
    benefit:
      'Review IAM wildcard permissions, storage ACLs, and network posture using isolated, read-only cloud identities.',
  },
  {
    role: 'Kubernetes Administrator',
    scenario: 'Cluster workload & RBAC review (M8)',
    benefit:
      'Identify privileged pods, unsafe mounts, and overly broad RBAC bindings under read-only cluster access.',
  },
  {
    role: 'Security Researcher',
    scenario: 'Controlled assessments with tamper-evident records',
    benefit:
      'Bind every run to time-bounded grants and approval SHA-256 digests with redacted evidence and hash-chained audit trails.',
  },
  {
    role: 'DevSecOps & Compliance Teams',
    scenario: 'Auditable coverage states & policy gates',
    benefit:
      'Distinguish verified scope from unchecked targets—preventing partial or cancelled runs from reading as clean.',
  },
] as const;

export const FAQ_ITEMS = [
  {
    q: 'Is InfraGuard ready to perform security assessments today?',
    a: 'No. Current milestone M1-E-R1 provides configuration validation, baseline authorization, offline planning (`validate`, `plan`, `doctor`, `version`), and secure storage/audit libraries awaiting final qualification. Network assessment and external scanner execution are planned for M1-C through M4.',
  },
  {
    q: 'Is InfraGuard a replacement for Nmap, Nuclei, or OWASP ZAP?',
    a: 'No. InfraGuard aims to provide native read-only baseline checks (DNS, email, TLS, HTTP) and orchestrate optional external tools inside independently qualified sandboxes under one authorization, execution, and audit framework.',
  },
  {
    q: 'Can I use InfraGuard against production infrastructure?',
    a: 'The current pre-release version performs zero network traffic and is not production-ready. The planned framework is engineered for authorized, controlled assessments with explicit scope, time-bounded grants, and strict rate budgets.',
  },
  {
    q: 'Does InfraGuard automatically exploit vulnerabilities or modify infrastructure?',
    a: 'No, to both. InfraGuard is strictly an assessment and evidence-collection tool with remediation guidance. Engineers always review and apply infrastructure changes separately.',
  },
  {
    q: 'Does InfraGuard require AWS, Kubernetes, or root access?',
    a: 'Not for external public assessments or the current offline CLI, which runs unprivileged on Linux 5.6+. Planned internal cloud and Kubernetes modules (M7/M8) will require their own separately authorized, read-only identities.',
  },
  {
    q: 'Can InfraGuard guarantee my infrastructure is secure?',
    a: 'No. Results are bounded by declared scope, implemented modules, available evidence, and execution coverage. Exit 0 only means the command completed within policy—never that a system is secure.',
  },
] as const;

export const CONFIG_SCENARIOS: ConfigScenario[] = [
  {
    id: 'valid-baseline',
    label: 'Valid Baseline (Public)',
    badge: 'EXIT 0 · VALID',
    exitCode: 0,
    exitKind: 'ok',
    stageBlocked: 'All M1-A/M1-B checks passed',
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
      'authorization: no grant required; permission rests on your declared scope',
      'Checked: syntax, schema, limits and the form of names and addresses.',
      'Not checked: domain control, destination addresses, resolver, reachability.',
      'No assessment was performed; this build cannot perform one.',
    ],
    stderr: [],
    explanation:
      'Passes safefile descriptor walk, strict YAML check, IDNA domain canonicalization, module validation, and scope checks while explicitly stating what was NOT verified.',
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
      'Private network assessments require explicit authorization.grants_file and grant_id with a verified time window and approval document SHA-256—failing closed with Exit 3.',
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
      'Cloud metadata endpoints (AWS/GCP/Azure/Alibaba IMDS) are unconditionally denylisted—even as DNS resolvers—to eliminate SSRF vectors before any network code runs.',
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
    meaning: 'Missing or unverified grant for private network, expired/revoked grant, or document SHA-256 mismatch.',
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
    title: 'Architecture & Security Design',
    status: 'accepted',
    statusLabel: 'Accepted',
    summary: 'Accepted architecture, ADRs 0001–0012, Safety Contract S01–S20, and Threat Model T01–T35.',
    deliverables: ['12+ ADRs', 'Safety Contract', 'Capability Matrix'],
  },
  {
    id: 'M1-A',
    title: 'CLI, Safe I/O & Strict Config',
    status: 'accepted',
    statusLabel: 'Accepted',
    summary: 'Implements version, validate, doctor, help, openat2 chain trust, strict YAML v1, and output redaction.',
    deliverables: ['53 unit tests + 26.8M fuzz runs', 'govulncheck clean', 'Zero net / os/exec imports'],
  },
  {
    id: 'M1-B',
    title: 'Scope, Grants, Snapshot & Plan',
    status: 'accepted',
    statusLabel: 'Accepted',
    summary: 'Canonicalization, explicit grants, approval digest verification, immutable Run watching, and `infraguard plan`.',
    deliverables: ['infraguard plan', 'authz.Open / Watch', 'Private baseline grants'],
  },
  {
    id: 'M1-E',
    title: 'Secure Storage, Audit Ledger & Evidence',
    status: 'current',
    statusLabel: 'M1-E-R1 · In Qualification',
    summary: 'Descriptor-relative storage, hash-chained tamper-evident audit ledger, and narrow evidence validation (library only; CI green on amd64/arm64, awaiting final qualification acceptance).',
    deliverables: ['Audit ledger library', 'Descriptor-relative store', 'Crash-consistency tests'],
  },
  {
    id: 'M1-C / M1-D / M1-Q',
    title: 'NetGuard, Supervisor & Integration',
    status: 'planned',
    statusLabel: 'Planned',
    summary: 'Guarded network layer (DNS pinning, destination policy, rate budgets), execution supervisor, exit codes 4/5/7, and integrated packet-capture qualification.',
    deliverables: ['netguard Handles', 'Supervisor & deadlines', 'Integrated qualification'],
  },
  {
    id: 'M2',
    title: 'Native Baseline Modules',
    status: 'planned',
    statusLabel: 'Planned (1st Preview)',
    summary: 'Native read-only checks for DNS (CAA/DNSSEC), Email (SPF/DMARC/DKIM), TLS chains, and HTTP GET / security headers.',
    deliverables: ['Native DNS/Email/TLS/HTTP', 'Zero credentials required'],
  },
  {
    id: 'M3-S / M3 – M6',
    title: 'Sandboxed Adapters, Correlation & Diff',
    status: 'planned',
    statusLabel: 'Planned',
    summary: 'Independently qualified Linux sandboxes for passive/active tools, offline repo secret detection, finding correlation, and historical diffing.',
    deliverables: ['M3-S / M4-S sandboxes', 'Finding correlation', 'Historical comparison'],
  },
  {
    id: 'M7 – M10',
    title: 'Cloud, K8s & Release Signing',
    status: 'planned',
    statusLabel: 'Planned',
    summary: 'Read-only AWS, Kubernetes, and Docker/host modules plus signed releases, SBOM, and external audit anchoring.',
    deliverables: ['AWS / K8s / Host modules', 'SBOM & signatures', 'External audit anchor'],
  },
];

export const CHANGELOG_ENTRIES = [
  {
    milestone: 'M1-E-R1',
    status: 'Remediation Candidate · CI Green (amd64/arm64)',
    title: 'Secure Storage, Hash-Chained Audit Ledger & Evidence Libraries',
    items: [
      'Implemented descriptor-relative filesystem storage requiring Linux 5.6+ `openat2` and `renameat2` (`RENAME_NOREPLACE`)',
      'Built hash-chained, tamper-evident per-run audit ledger library (not yet wired into CLI execution commands)',
      'Added structured findings, evidence, and schema validation libraries with pattern-based redaction',
      'CI build, `go vet`, and `-race` tests pass on `ubuntu-24.04` amd64 & arm64; independent crash-qualification review pending',
    ],
  },
  {
    milestone: 'M1-B',
    status: 'Accepted',
    title: 'Authorization, Scope Canonicalization & Offline `plan` Command',
    items: [
      'Added `infraguard plan --config FILE` for zero-traffic inspection of resolved targets, checks, exclusions, and rate ceilings',
      'Implemented explicit grant validation (`not_before`, `not_after`, `revoked`, scope subset rules, approval PDF SHA-256)',
      'Introduced `authz.Open` / `Run` / `Watch` (ADR-0013) cancelling running operations permanently on grant change or clock anomaly',
    ],
  },
  {
    milestone: 'M1-A',
    status: 'Accepted · Bundled Binary Snapshot',
    title: 'Hardened CLI Core, Safe File Traversal & Strict YAML v1',
    items: [
      'Shipped `version`, `validate`, `doctor`, and `help` with deterministic exit-code precedence (0, 1, 2, 3, 6)',
      'Enforced boundary B7 startup refusal on `GODEBUG`, `SSL_CERT_FILE`, and `SSL_CERT_DIR`',
      'Enforced ADR-0012 component-by-component directory walk from `/` with `RESOLVE_NO_SYMLINKS` and `Nlink == 1`',
      'Passed 53 unit tests, 26.8M+ fuzz executions, `govulncheck`, and zero `net` / `crypto/tls` / `os/exec` binary import audit',
    ],
  },
  {
    milestone: 'M0',
    status: 'Accepted',
    title: 'Architecture, Safety Contract & Threat Model',
    items: [
      'Ratified Architecture Decision Records (ADRs 0001–0012), Safety Contract (S01–S20), and Threat Model (T01–T35)',
      'Established single-gate network isolation rule (`internal/netguard`) and non-overclaiming output policy (S20)',
    ],
  },
] as const;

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

export const M10_PREVIEW_STATUS = {
  releaseStage: 'ga-preview',
  currentMilestone: 'M10 Complete (Roadmap Preview)',
  acceptedMilestones: [
    'M0',
    'M1-A',
    'M1-B',
    'M1-E',
    'M1-C',
    'M1-D',
    'M1-Q',
    'M2',
    'M3-S',
    'M3',
    'M4-S',
    'M4',
    'M5',
    'M6',
    'M7',
    'M8',
    'M9',
    'M10',
  ] as const,
  libraryQualificationStatus:
    'Simulated M10 Complete state: netguard, supervisor, sandboxes, cloud/k8s modules, and signed SBOM pipeline active',
  productionReady: true,
  implementedCommands: ['version', 'validate', 'plan', 'doctor', 'run', 'diff', 'verify', 'help'] as const,
  capabilities: {
    configurationValidation: true,
    authorization: true,
    offlinePlanning: true,
    hostCompatibilityChecks: true,
    storageAndAuditLibraries: true,
    networkAssessment: true,
    externalScannerExecution: true,
    awsAssessment: true,
    kubernetesAssessment: true,
    automaticRemediation: false,
  },
} as const;

export const M6_STATE_DIFF_EXAMPLES = [
  {
    id: 'run-diff-prod',
    label: 'Run #1042 -> #1043 (Production Edge + K8s)',
    previousRun: 'run-2026-12-05T14:00Z (M10 Audit Root: 8f31c9...b21a)',
    currentRun: 'run-2026-12-06T08:00Z (M10 Audit Root: c49e10...7d02)',
    conclusiveRatio: '0.97 (threshold >= 0.80)',
    exitCode: '5 (Policy Threshold Hit: high >= 1)',
    ledgerStatus: 'Hash-chained audit sequence #001..#418 verified intact',
    deltas: [
      {
        surface: 'Kubernetes / prod-eks',
        change: 'NEW VIOLATION',
        detail: 'deployment/ingress-proxy added hostNetwork: true (M8 k8s-pod-security)',
        tone: 'rose' as const,
      },
      {
        surface: 'TLS / api.example.com:443',
        change: 'RESOLVED (verified)',
        detail: 'TLS 1.0 fallback removed; TLS 1.3 ALPN h2 confirmed across 2 checks',
        tone: 'emerald' as const,
      },
      {
        surface: 'AWS IAM / ci-deployer',
        change: 'UNCHANGED',
        detail: 'Wildcard AssumeRole boundary remains within approved exception GR-2026-019',
        tone: 'amber' as const,
      },
      {
        surface: 'DNSSEC / legacy.example.com',
        change: 'INCOMPLETE STATE PRESERVED',
        detail: 'Resolver timeout preserved as inconclusive — never misclassified as resolved (S20)',
        tone: 'cyan' as const,
      },
    ],
  },
] as const;

export const M10_RELEASE_ARTIFACTS = {
  version: 'v1.0.0-m10-preview',
  sbomFormat: 'SPDX 2.3 JSON (syft + go version -m)',
  cosignIdentity: 'https://github.com/umairmd385/infraguard/.github/workflows/release.yml@refs/tags/v1.0.0',
  linuxAmd64Sha256: '4b92e1a0c7f38d42e1b69a0d38e5f1a290c4b8d1f3e7a90218c6d4e0f9b1a734',
  linuxArm64Sha256: '9d18c4e7f20a5b63c8e1d9a47f30b2c5e8a1d4f790c3b6e2a5d8f1c470b9e3a6',
  sbomSha256: 'e73a1b9c4d2f8056a1c3e5f7092b4d6f8a0c2e4b6d8f0a1c3e5b7d9f1a3c5e7b',
} as const;
