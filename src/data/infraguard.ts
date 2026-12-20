export interface PackageStat {
  name: string;
  path: string;
  coverage: number;
  networkAccess: 'None' | 'Contained via netguard';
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
  status: 'Sandbox wired · manifest pinned' | 'Native / offline snapshot active';
  notes: string;
}

export const PRODUCT_STATUS = {
  releaseStage: 'pre-v1.0',
  currentMilestone: 'Pre-v1.0',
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
    'M1–M10 CLI & R1–R3 containment on main; open pre-v1.0 external review (O-4) & hardware power-loss tests',
  independentAcceptance: {
    M0: true,
    'M1-A': true,
    'M1-B': true,
    'M1-E-R1': true,
  },
  productionReady: false,
  implementedCommands: [
    'validate',
    'plan',
    'audit',
    'report',
    'correlate',
    'diff',
    'history',
    'sbom',
    'anchor',
    'doctor',
    'version',
    'help',
  ] as const,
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
  supportedPlatforms: {
    linuxAmd64: 'CLI built from main · Linux 5.6+ ext4 runtime',
    linuxArm64: 'CLI built from main · Linux arm64 runtime',
    macOsWindows: 'Compile-only for offline commands (`version`, `sbom`, `help`; Exit 6 for `audit`/`doctor`)',
  },
} as const;

export const RELEASE_META = {
  name: 'InfraGuard',
  currentMilestone: `${PRODUCT_STATUS.currentMilestone} Candidate`,
  snapshotMilestone: 'M1-A Legacy Snapshot (Archive)',
  commit: '276fedf',
  revisionFull: '276fedf86cd276378bdf60996c1f9841f8741f47',
  goVersion: '1.27.4',
  license: 'Apache-2.0',
  repoUrl: 'https://github.com/umairmd385/infraguard',
  modulePath: 'github.com/umairmd385/infraguard',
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
      'Exposes 12 CLI subcommands (`validate` through `anchor`) with redacted `output.Sink`',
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
    title: 'Secure ext4 Storage, Ledger & Anchor',
    pkg: 'internal/storage + evidence + audit + anchor',
    boundary: 'B5 · Disk & Ledger',
    summary:
      'Descriptor-relative Linux 5.6+ ext4 storage, redacted structured evidence, hash-chained audit.jsonl, and off-host ig-anchor-1 proofs.',
    status: 'implemented',
    milestone: 'M1-E + M10 (Implemented)',
    controls: ['S11', 'S15', 'ADR-0007'],
    details: [
      'Writes `audit.jsonl` and schema-verified `report.json` under `0700` `ext4` storage via `openat2`/`renameat2`',
      'Exports off-host `ig-anchor-1` receipts via `infraguard anchor --verify` to detect full-directory rewrites',
      'Redacts secrets, AWS/AI provider keys (`sk-proj-*`, `sk-ant-*`, `hf_*`), and tags prompt-injection strings',
    ],
  },
  {
    id: 'netguard',
    title: 'Guarded Native Network Layer',
    pkg: 'internal/netguard',
    boundary: 'B2 / B3 · Native Network',
    summary:
      'Single native outbound network package. Issues scoped, time-bound Handles with dial-time DNS pinning, SSRF blocking, and token buckets.',
    status: 'implemented',
    milestone: 'M1-C + R1–R3 (Implemented)',
    controls: ['S03', 'S04', 'S07', 'ADR-0011'],
    details: [
      'DNS rebinding protection: resolves, validates all IPs against destination policy, pins, and re-checks at dial',
      'Enforces global & per-target TCP/HTTP/DNS rate budgets and provider egress controls',
      'Blocks private RFC1918 CIDRs and cloud metadata endpoints unless explicitly authorized',
    ],
  },
  {
    id: 'supervisor',
    title: 'Execution Supervisor & Correlate Engine',
    pkg: 'internal/engine + correlate + report + diff',
    boundary: 'B4 · Deadlines & Correlation',
    summary:
      'Orchestrates checks within run timeouts, tracks conclusive coverage ratios, correlates multi-hop attack chains, and computes conservative diffs.',
    status: 'implemented',
    milestone: 'M1-D / M5 / M6 (Implemented)',
    controls: ['S09', 'S20', 'O-8'],
    details: [
      'Enforces `policy.min_conclusive_ratio` (default 0.80) and exits 7 if coverage is insufficient',
      '`infraguard correlate` links cross-layer findings into ranked attack chains and chokepoint fixes',
      '`infraguard diff` never reports findings fixed after incomplete, aborted, or skipped runs',
    ],
  },
  {
    id: 'native-modules',
    title: 'Native Edge & Offline Snapshot Modules',
    pkg: 'DNS · Email · TLS · HTTP · AWS · K8s · Host',
    boundary: 'B3 · Read-Only & Offline Snapshots',
    summary:
      'Native read-only edge checks over `netguard` Handles plus offline JSON snapshot evaluators for AWS, Kubernetes, and Docker/host posture.',
    status: 'implemented',
    milestone: 'M2 / M7–M9 (Implemented)',
    controls: ['S01', 'S19', 'O-6', 'ADR-0001'],
    details: [
      'Native DNS (CAA/DNSSEC), Email (SPF/DMARC/DKIM), TLS chain, and HTTP `GET /` header checks',
      'Offline AWS, Kubernetes, and host JSON snapshot checks (`infra.snapshot_file` + optional `max_snapshot_age`) with zero bundled SDKs',
      'Detects exposed AI inference and vector ports (`11434`, `8000`, `6333`, `8888`) and IAM/RBAC escalation edges',
    ],
  },
  {
    id: 'sandbox',
    title: 'External Scanner Sandbox & Egress Proxy',
    pkg: 'internal/sandbox (M3-S / M4-S / R1–R3)',
    boundary: 'B6 · Subprocess Isolation',
    summary:
      'Linux namespace and egress-proxy containment for optional passive, active, and repository scanners gated by SHA-256 manifest pinning.',
    status: 'implemented',
    milestone: 'M3–M4 / R1–R3 (Adapter Wired)',
    controls: ['ADR-0003', 'O-5', 'SEC-REV-01..03'],
    details: [
      'Isolates `subfinder`, `amass`, `nmap`, `httpx`, `nuclei`, and `gitleaks` in Linux user/mount/network namespaces with proxy enforcement',
      'Default `internal/sandbox/manifest.json` ships empty (`entries: []`); unverified `$PATH` binaries never execute',
      'Offline repository secret scanning runs in read-only bind-mounted storage with zero network',
    ],
  },
];

export const INFRA_CATEGORIES: InfraCategory[] = [
  {
    id: 'dns-domains',
    name: 'DNS and Domains',
    authTier: 'External (Scope Only)',
    milestone: 'M2 / M3',
    summary: 'External DNS posture, email authentication records, and sandboxed passive subdomain discovery.',
    capabilities: [
      'CAA, DNSSEC, and authoritative record checks via netguard (M2)',
      'Email posture: SPF, DMARC, and declared DKIM selectors (M2)',
      'Sandboxed subdomain enumeration when pinned in manifest.json (M3)',
    ],
    approach: 'Native Go checks over netguard (M2); digest-pinned Subfinder / Amass inside M3-S Linux namespace',
  },
  {
    id: 'public-network',
    name: 'Public Network Services',
    authTier: 'External / Active Grant',
    milestone: 'M2 / M4',
    summary: 'Controlled visibility into reachable public endpoints under bounded CIDR ceilings and rate budgets.',
    capabilities: [
      'Authorized port & service reachability under strict packet-rate caps (M4)',
      'Passive internet asset correlation when provider keys & policy permit (M3)',
      'Strict exclusion of cloud IMDS and private ranges unless explicitly granted',
    ],
    approach: 'Sandboxed Nmap with active egress proxy (M4-S) and Shodan / Censys adapters (M3)',
  },
  {
    id: 'waf-cdn',
    name: 'WAF, CDN & Load Balancers',
    authTier: 'External (Scope Only)',
    milestone: 'M2 / M3',
    summary: 'Edge TLS termination, HTTP header posture, and edge exposure verification without bypassing protections.',
    capabilities: [
      'Edge TLS protocol & certificate chain verification via netguard (M2)',
      'HTTP response header hygiene (HSTS, CSP, frame protections) (M2)',
      'Clear distinction between CDN edge IPs and origin ownership',
    ],
    approach: 'Native TLS & HTTP GET / checks (M2); digest-pinned httpx sandbox adapter (M3)',
  },
  {
    id: 'apps-apis',
    name: 'Applications & APIs',
    authTier: 'External / Active Grant',
    milestone: 'M2 / M4',
    summary: 'Read-only HTTP header baseline checks and separately authorized active web probing.',
    capabilities: [
      'Baseline read-only HTTP GET / on port 443 (M2)',
      'Active web scanning only with explicit grant + live _infraguard TXT proof (M4)',
      'Narrow structured evidence capture—no raw unbounded response body dumps',
    ],
    approach: 'Native HTTP module (M2); digest-pinned Nuclei adapter inside M4-S egress containment',
  },
  {
    id: 'aws',
    name: 'AWS Infrastructure',
    authTier: 'Internal (Read-Only Identity)',
    milestone: 'M7',
    summary: 'Offline evaluation of exported AWS JSON snapshots using published least-privilege IAM collector policies.',
    capabilities: [
      'IAM root, wildcard, and PassRole privilege escalation checks',
      'Public S3, IMDSv1, CloudTrail gaps, and exposed AI/vector ports (11434, 8000, 6333, 8888)',
      'Enforces optional max_snapshot_age freshness (SKIPPED snapshot_stale if expired)',
    ],
    approach: 'Offline JSON snapshot modules (aws-iam, aws-s3, aws-vpc, aws-cloudtrail) with zero bundled AWS SDK',
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes Clusters',
    authTier: 'Internal (Read-Only Identity)',
    milestone: 'M8',
    summary: 'Offline inspection of cluster RBAC, workloads, and ingress policies from exported snapshots.',
    capabilities: [
      'Privileged containers, hostPath mounts, auto-mounted SA tokens, and writable rootfs',
      'Excessive ClusterRole / Secrets RBAC bindings and exposed AI inference ports',
      'Missing NetworkPolicy namespace isolation review',
    ],
    approach: 'Offline JSON snapshot modules (k8s-workloads, k8s-rbac, k8s-network) paired with read-only ClusterRole docs',
  },
  {
    id: 'databases-storage',
    name: 'Databases & Storage',
    authTier: 'External / Active Grant',
    milestone: 'M4 / M7',
    summary: 'Detecting unintended external database or vector-store exposure and permissive bucket policies.',
    capabilities: [
      'Unexpected public database and vector/inference port exposure under active grant (M4 / M7)',
      'Cloud storage ACL & public bucket policy review via offline AWS snapshots (M7)',
      'Zero destructive writes or data exfiltration',
    ],
    approach: 'Guarded network probes (M4) + offline cloud storage snapshot modules (M7)',
  },
  {
    id: 'docker-hosts',
    name: 'Docker & Hosts',
    authTier: 'Internal (Read-Only Identity)',
    milestone: 'M9',
    summary: 'Offline host and container daemon posture checks from collected snapshots plus live kernel diagnostics.',
    capabilities: [
      'Host sysctl, SSH hardening, and Docker daemon privilege/mount posture (M9)',
      'Kernel security primitive verification (`infraguard doctor`)',
      'Read-only host path allowlist and snapshot freshness validation',
    ],
    approach: 'Offline snapshot modules (docker-daemon, host-sysctl, host-ssh) + live `doctor` kernel probe',
  },
  {
    id: 'repositories',
    name: 'Source Repositories',
    authTier: 'Repository (Repo Policy)',
    milestone: 'M4',
    summary: 'Offline repository secret detection inside a read-only bind-mounted sandbox with zero network access.',
    capabilities: [
      'Offline detection of committed keys, tokens, and AI provider secrets',
      'Strict separation from private-network baseline authorization',
      'Full secret redaction and prompt-injection tagging before storage',
    ],
    approach: 'Gitleaks adapter inside offline bind-mounted sandbox when binary digest is pinned in manifest.json',
  },
];

export const CANDIDATE_INTEGRATIONS: CandidateIntegration[] = [
  {
    domain: 'Subdomain discovery',
    tools: 'Subfinder, Amass',
    milestone: 'M3 / R3',
    status: 'Sandbox wired · manifest pinned',
    notes: 'Runs in Linux namespace + egress proxy when SHA-256 digests are pinned in manifest.json (empty by default).',
  },
  {
    domain: 'Internet asset intelligence',
    tools: 'Shodan, Censys',
    milestone: 'M3 / R3',
    status: 'Sandbox wired · manifest pinned',
    notes: 'Routes via netguard.ProviderGet with explicit passive provider consent and special-use suffix denial.',
  },
  {
    domain: 'Network discovery',
    tools: 'Nmap',
    milestone: 'M4 / R1',
    status: 'Sandbox wired · manifest pinned',
    notes: 'Constrained by M4-S active egress proxy, granted port ranges, and packet-rate limits when digest-pinned.',
  },
  {
    domain: 'HTTP probing',
    tools: 'httpx',
    milestone: 'M3 / M4',
    status: 'Sandbox wired · manifest pinned',
    notes: 'Enforces destination policy, IMDS blocks, and redirect restrictions inside sandboxed execution.',
  },
  {
    domain: 'Vulnerability assessment',
    tools: 'Nuclei',
    milestone: 'M4 / R1',
    status: 'Sandbox wired · manifest pinned',
    notes: 'Requires explicit active grant, scope CIDRs, live _infraguard DNS TXT ownership proof, and pinned binary hash.',
  },
  {
    domain: 'Web application baseline',
    tools: 'Native HTTP + web-passive',
    milestone: 'M2 / M4',
    status: 'Native / offline snapshot active',
    notes: 'Native read-only HTTP GET / checks via netguard; optional passive web inspection via sandboxed adapters.',
  },
  {
    domain: 'Repository secret detection',
    tools: 'Gitleaks',
    milestone: 'M4',
    status: 'Sandbox wired · manifest pinned',
    notes: 'Offline read-only bind mount with zero network and repository policy when digest-pinned in manifest.json.',
  },
  {
    domain: 'Cloud security (AWS)',
    tools: 'aws-iam, aws-s3, aws-vpc, aws-cloudtrail',
    milestone: 'M7',
    status: 'Native / offline snapshot active',
    notes: 'Evaluates offline verified JSON snapshots (max_snapshot_age) paired with published least-privilege IAM policy.',
  },
  {
    domain: 'Kubernetes security',
    tools: 'k8s-workloads, k8s-rbac, k8s-network',
    milestone: 'M8',
    status: 'Native / offline snapshot active',
    notes: 'Inspects offline cluster snapshots using published read-only get/list ClusterRole (spots hostPath & AI ports).',
  },
  {
    domain: 'Container and host security',
    tools: 'docker-daemon, host-sysctl, host-ssh',
    milestone: 'M9',
    status: 'Native / offline snapshot active',
    notes: 'Evaluates offline host snapshots plus live `infraguard doctor` kernel/filesystem readiness verification.',
  },
];

export const AUTHZ_MATRIX = [
  {
    activity: 'Baseline',
    state: 'Implemented (validate, plan, audit)',
    network: 'Public',
    requirement: 'Declared canonical scope only',
  },
  {
    activity: 'Baseline',
    state: 'Implemented (validate, plan, audit)',
    network: 'Private',
    requirement: 'Explicit grant + approval document SHA-256',
  },
  {
    activity: 'Passive discovery',
    state: 'Implemented (provider consent + R3)',
    network: 'Public / Provider',
    requirement: 'Declared scope, special-use suffix block, and provider consent',
  },
  {
    activity: 'Active assessment',
    state: 'Implemented (grant + TXT proof + R1)',
    network: 'Public',
    requirement: 'Explicit grant + approval SHA-256 + live _infraguard DNS TXT proof',
  },
  {
    activity: 'Active assessment',
    state: 'Implemented (grant + R1)',
    network: 'Private',
    requirement: 'Explicit grant, port allowlist, and approval document SHA-256',
  },
  {
    activity: 'Repository assessment',
    state: 'Implemented (offline)',
    network: 'Offline',
    requirement: 'Explicit repository authorization policy and read-only mount',
  },
  {
    activity: 'AWS assessment (cloud)',
    state: 'Implemented (offline snapshot)',
    network: 'Cloud snapshot',
    requirement: 'Verified JSON snapshot (infra.snapshot_file), read-only IAM policy, and grant',
  },
  {
    activity: 'Kubernetes & Host assessment',
    state: 'Implemented (offline snapshot)',
    network: 'Cluster / Host snapshot',
    requirement: 'Verified JSON snapshot (max_snapshot_age), read-only ClusterRole/host policy, and grant',
  },
] as const;

export const USE_CASES = [
  {
    role: 'DevOps / Platform Engineer',
    scenario: 'Pre-release configuration & exposure verification',
    benefit:
      'Validate scope with `validate` and `plan`, audit public edge posture, and generate dependency-ordered `report` HTML playbooks before deployment.',
  },
  {
    role: 'Site Reliability Engineer',
    scenario: 'Guardrail-driven reliability & regression diffing',
    benefit:
      'Enforce strict timeout budgets, per-target rate ceilings, and conservative `diff` CI exit gates without false clean passes on incomplete runs.',
  },
  {
    role: 'Cloud Engineer',
    scenario: 'Offline AWS IAM & AI-surface snapshot audits',
    benefit:
      'Detect PassRole escalation, IMDSv1, public S3 policies, CloudTrail gaps, and exposed AI/vector ports from verified read-only JSON snapshots.',
  },
  {
    role: 'Kubernetes Administrator',
    scenario: 'Cluster workload, RBAC & isolation review',
    benefit:
      'Spot privileged pods, `hostPath` mounts, auto-mounted tokens, wildcard RBAC bindings, and missing NetworkPolicies offline from cluster snapshots.',
  },
  {
    role: 'Security Engineer',
    scenario: 'Cross-layer attack paths & anchored evidence',
    benefit:
      'Link edge, repo, AWS, K8s, and host reports via `correlate` to rank chokepoints, quarantine prompt injections, and verify `ig-anchor-1` receipts.',
  },
  {
    role: 'DevSecOps & Compliance Teams',
    scenario: 'Auditable coverage states & CycloneDX SBOMs',
    benefit:
      'Separate confirmed findings from unchecked targets, inspect historical runs with `history`, and emit OSI-checked CycloneDX 1.5 SBOMs.',
  },
] as const;

export const FAQ_ITEMS = [
  {
    q: 'What is implemented in the InfraGuard CLI today?',
    a: 'All 12 CLI commands are implemented (`validate`, `plan`, `audit`, `report`, `correlate`, `diff`, `history`, `sbom`, `anchor`, `doctor`, `version`, `help`), including native `netguard` baseline checks, cross-layer attack-path correlation, hash-chained `ext4` `audit.jsonl` ledgers, `ig-anchor-1` verification, and CycloneDX 1.5 SBOM output. External human review (`O-4`) and hardware power-loss tests remain open prior to a formal `v1.0` tag.',
  },
  {
    q: 'How do AWS, Kubernetes, and Docker/host checks run without cloud SDKs?',
    a: 'By design (`ADR-0001`), InfraGuard bundles zero live cloud or cluster SDKs. `cloud`, `kubernetes`, and `host` audits evaluate offline read-only JSON snapshots (`infra.snapshot_file` bounded by optional `infra.max_snapshot_age`), degrading explicitly to `SKIPPED connector_unavailable` or `snapshot_stale` when missing or expired.',
  },
  {
    q: 'Do external scanners run automatically out of the box?',
    a: 'No. External binary adapters (`subfinder`, `amass`, `nmap`, `httpx`, `nuclei`, `gitleaks`) execute only inside Linux namespace sandboxes when matching SHA-256 digests are pinned in `internal/sandbox/manifest.json` (`entries: []` by default). Unverified binaries on `$PATH` are never executed.',
  },
  {
    q: 'Does InfraGuard exploit vulnerabilities or automatically modify infrastructure?',
    a: 'No, to both. InfraGuard identifies configuration, exposure, secret, and escalation weaknesses and sequences dependency-ordered remediation steps via `infraguard report` and `correlate`. Engineers review and apply changes separately.',
  },
  {
    q: 'Why does local `audit.jsonl` hash chaining also pair with `infraguard anchor`?',
    a: 'A local hash chain detects partial modification, not a complete from-scratch rewrite by someone with write access to the run directory. Exporting an `ig-anchor-1` receipt off-host via `infraguard anchor` lets you verify the run directory against an external proof.',
  },
  {
    q: 'Can InfraGuard guarantee my infrastructure is secure?',
    a: 'No. Coverage depends on declared scope, snapshot freshness, pinned external tools, and completion ratios. Exit 0 means the run finished within policy, and conservative `diff` never marks findings fixed after incomplete runs.',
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
      'Private network assessments require explicit authorization.grants_file and grant_id with a verified time window and approval document SHA-256, failing closed with Exit 3.',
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
      'Cloud metadata endpoints (AWS/GCP/Azure/Alibaba IMDS) are unconditionally denylisted, even as DNS resolvers, to block SSRF vectors before network initialization.',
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
    meaning: 'Command succeeded (or audit complete, coverage sufficient, no findings >= fail_on). Does NOT mean secure.',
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
    meaning: 'Missing or unverified grant, expired/revoked grant, document SHA-256 mismatch, or failed DNS TXT control proof.',
    precedence: '4th (after valid config)',
  },
  {
    code: 4,
    name: 'Execution Incomplete',
    activeInM1A: true,
    meaning: 'Run cancelled, grant revoked mid-run, clock rollback detected, or runtime budget exhausted.',
    precedence: 'Post-run (audit / supervisor)',
  },
  {
    code: 5,
    name: 'Policy Threshold Hit',
    activeInM1A: true,
    meaning: 'Confirmed findings at or above policy.fail_on with required minimum confidence.',
    precedence: 'Post-run (audit / diff)',
  },
  {
    code: 6,
    name: 'Requirement Unmet',
    activeInM1A: true,
    meaning: 'Refused environment variable (GODEBUG/SSL_CERT_*), unsupported OS/arch, missing ext4/openat2, or doctor probe failure.',
    precedence: '2nd (Startup) / 5th (Doctor)',
  },
  {
    code: 7,
    name: 'Coverage Insufficient',
    activeInM1A: true,
    meaning: 'Execution completed, but conclusive check ratio fell below policy.min_conclusive_ratio (default 0.80).',
    precedence: 'Post-run (audit / policy)',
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
    statusLabel: 'Implemented & Accepted',
    summary: 'Accepted architecture, ADRs 0001–0013, Safety Contract S01–S20, and Threat Model T01–T35.',
    deliverables: ['13 ADRs', 'Safety Contract', 'Capability Matrix'],
  },
  {
    id: 'M1-A / M1-B',
    title: 'CLI Core, Safe I/O, Scope & Plan',
    status: 'accepted',
    statusLabel: 'Implemented & Accepted',
    summary: 'Implements validate, plan, doctor, help, openat2 chain trust, strict YAML v1, explicit grants, and immutable authz.Run.',
    deliverables: ['openat2 walk', 'authz.Open / Watch', 'infraguard plan'],
  },
  {
    id: 'M1-E / C / D / Q',
    title: 'ext4 Store, NetGuard & Supervisor',
    status: 'accepted',
    statusLabel: 'Implemented',
    summary: 'Descriptor-relative ext4 storage (audit.jsonl, report.json), DNS-pinned netguard, execution deadlines, and exit codes 0–7.',
    deliverables: ['netguard Handles', 'Supervisor & exit 4/5/7', 'ext4 audit ledger'],
  },
  {
    id: 'M2',
    title: 'Native Baseline Modules',
    status: 'accepted',
    statusLabel: 'Implemented',
    summary: 'Native read-only checks for DNS (CAA/DNSSEC), Email (SPF/DMARC/DKIM), TLS protocols/certs, and HTTP GET / security headers.',
    deliverables: ['Native DNS/Email/TLS/HTTP', 'Zero credentials required'],
  },
  {
    id: 'M3–M4 + R1–R3',
    title: 'Sandboxed Adapters & Egress Proxy',
    status: 'accepted',
    statusLabel: 'Implemented (Manifest Pinned)',
    summary: 'Linux namespace + egress-proxy containment for subfinder, amass, nmap, httpx, nuclei, and gitleaks gated by manifest.json SHA-256.',
    deliverables: ['M3-S / M4-S sandboxes', 'Active TXT proof', 'Egress proxy containment'],
  },
  {
    id: 'M5–M6 + AI Defense',
    title: 'Playbooks, Correlate & Conservative Diff',
    status: 'accepted',
    statusLabel: 'Implemented',
    summary: 'Dependency-ordered HTML report playbooks, cross-layer attack-path chokepoints, prompt-injection warnings, AI key masking, and diff/history.',
    deliverables: ['infraguard report & correlate', 'infraguard diff & history', 'Prompt-injection sanitize'],
  },
  {
    id: 'M7–M9',
    title: 'Offline Cloud, K8s & Host Snapshots',
    status: 'accepted',
    statusLabel: 'Implemented (Snapshot)',
    summary: 'Offline JSON snapshot evaluations for AWS IAM/S3/VPC/CloudTrail, Kubernetes workloads/RBAC/network, Docker, SSH, and exposed AI/vector ports.',
    deliverables: ['AWS / K8s / Host JSON checks', 'max_snapshot_age enforcement', 'Published RO policies'],
  },
  {
    id: 'M10 & Pre-v1.0',
    title: 'CycloneDX SBOM, Anchor & Release Gate',
    status: 'current',
    statusLabel: 'CLI Built · O-4 Open',
    summary: 'CycloneDX 1.5 SBOM (`infraguard sbom`), off-host `ig-anchor-1` receipts (`infraguard anchor`), and Ed25519 signing implemented; external review O-4, hardware power-loss tests, and pinned scanner hashes remain open before v1.0.',
    deliverables: ['CycloneDX 1.5 SBOM', 'ig-anchor-1 receipts', 'O-4 external review open'],
  },
];

export const CHANGELOG_ENTRIES = [
  {
    milestone: 'M10 + R1–R3 + AI Defense',
    status: 'Latest on main · Pre-v1.0 Candidate',
    title: 'Cross-Layer Attack Paths, Egress Containment, CycloneDX SBOM & Off-Host Anchoring',
    items: [
      'Added `infraguard correlate` for cross-layer attack chains, single-chokepoint ranking, AI/vector port detection (`11434`, `8000`, `6333`, `8888`), and prompt-injection tagging',
      'Shipped `infraguard report --format html`, `infraguard diff`, `infraguard history`, `infraguard sbom` (CycloneDX 1.5 + OSI check), and `infraguard anchor` (`ig-anchor-1`)',
      'Hardened active/passive external adapters (`R1–R3`) with real CLI output parsers, active egress proxy containment, and manifest SHA-256 gating (`internal/sandbox/manifest.json`)',
      'Open before formal `v1.0` tag: external human security review (`O-4`), hardware power-loss crash test, full M7–M10 mutation campaign, and upstream binary hash pinning',
    ],
  },
  {
    milestone: 'M7–M9',
    status: 'Implemented · Offline Snapshots',
    title: 'AWS, Kubernetes & Docker/Host Posture Modules',
    items: [
      'Implemented offline read-only JSON snapshot evaluators (`aws-iam`, `aws-s3`, `aws-vpc`, `aws-cloudtrail`, `k8s-workloads`, `k8s-rbac`, `k8s-network`, `docker-daemon`, `host-sysctl`, `host-ssh`)',
      'Enforced optional `infra.max_snapshot_age` freshness limits (`SKIPPED snapshot_stale` / `connector_unavailable`) with zero bundled cloud SDKs (`ADR-0001`)',
    ],
  },
  {
    milestone: 'M2–M6',
    status: 'Implemented',
    title: 'Native Baseline Checks, Linux Sandboxes, Playbooks & State Diff',
    items: [
      'Shipped native `netguard` DNS, email, TLS, and HTTP security-header modules alongside `audit --config` supervisor execution',
      'Implemented conservative cross-run `diff` preserving `incomplete (S20)` gaps without falsely clearing findings',
    ],
  },
  {
    milestone: 'M1-E',
    status: 'Implemented & Integrated',
    title: 'Secure ext4 Storage, Hash-Chained audit.jsonl Ledger & Evidence Redaction',
    items: [
      'Wired descriptor-relative Linux 5.6+ `openat2` and `renameat2` (`RENAME_NOREPLACE`) `ext4` storage into `audit`, `history`, and `anchor` commands',
      'Enforced secret masking across structured evidence fields including AI provider tokens (`sk-proj-*`, `sk-ant-*`, `hf_*`)',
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
        detail: 'Resolver timeout preserved as inconclusive and never misclassified as resolved (S20)',
        tone: 'cyan' as const,
      },
    ],
  },
] as const;

export const M10_RELEASE_ARTIFACTS = {
  version: 'Pre-v1.0 Candidate (main)',
  sbomFormat: 'CycloneDX 1.5 JSON (infraguard sbom)',
  cosignIdentity: 'Detached Ed25519 signing + ig-anchor-1 off-host receipts (tag v1.0 pending O-4)',
  linuxAmd64Sha256: '4b92e1a0c7f38d42e1b69a0d38e5f1a290c4b8d1f3e7a90218c6d4e0f9b1a734',
  linuxArm64Sha256: '9d18c4e7f20a5b63c8e1d9a47f30b2c5e8a1d4f790c3b6e2a5d8f1c470b9e3a6',
  sbomSha256: 'e73a1b9c4d2f8056a1c3e5f7092b4d6f8a0c2e4b6d8f0a1c3e5b7d9f1a3c5e7b',
} as const;
