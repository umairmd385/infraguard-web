import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import { RELEASE_META } from '../data/infraguard';
import { usePageMeta } from '../hooks/usePageMeta';
import './landing.css';

const REPO = RELEASE_META.repoUrl;
const INSTALL = 'curl -fsSL https://raw.githubusercontent.com/umairmd385/infraguard/main/scripts/install.sh | bash';

/* Excerpt of real `infraguard plan` output for configs/example.yaml (revision 867e99e). */
const PLAN_OUTPUT = `$ infraguard plan --config example.yaml
PLAN ONLY: nothing was contacted and no name was resolved
run activity=baseline network=public modules=dns,email,tls,http
authorization: no grant required; permission rests on your declared scope
target domain example.com
check dns.resolution example.com mandatory
check email.spf      example.com optional
check tls.certificate example.com mandatory
check http.response  example.com mandatory
  … 7 more checks
limit concurrency=2 max_targets=100 retries=0 dns_retries=1
policy fail_on=high min_confidence=medium min_conclusive_ratio=0.8`;

const SURFACES = [
  ['Public edge', 'DNS, email, TLS and HTTP headers', 'Native Go, rate limited', 'Declared scope'],
  ['AWS', 'IAM escalation, public S3, open ports, CloudTrail gaps', 'Exported JSON snapshot', 'Signed grant'],
  ['Kubernetes', 'Privileged pods, RBAC, network policy, IRSA roles, exposed services', 'Exported JSON snapshot', 'Signed grant'],
  ['Linux and Docker hosts', 'SSH, sysctl and daemon posture', 'Collected snapshot', 'Declared scope'],
  ['Web exposure', 'Exposed .git and .env files, debug and API endpoints', 'Nuclei, sandboxed. Experimental, amd64 only', 'Signed grant'],
  ['Ports and services', 'Open ports and what listens on them', 'Not enabled in this build', 'Signed grant'],
  ['Repositories', 'Committed keys and tokens', 'Not enabled in this build', 'Repository policy'],
] as const;

const REFUSALS = [
  ['No grant, no run', 'Private, active and cloud checks need a signed, time-limited grant.', 'authorization: a grant is required for this network'],
  ['Typos stop it', 'Unknown YAML keys are errors, never silently ignored.', 'assessment: line 9: unknown key "networks"'],
  ['Metadata stays closed', 'Cloud metadata addresses are blocked, even as a DNS resolver.', 'dns.resolver: line 12: address is a blocked cloud endpoint'],
  ['Unknown binaries never run', 'External scanners execute only when their digest is pinned. Only one Nuclei release is.', 'SKIPPED binary_unavailable'],
] as const;

const CHAIN = [
  ['Workload', 'A pod runs with a Kubernetes ServiceAccount.'],
  ['ServiceAccount', 'It assumes an AWS IAM role.'],
  ['IAM role', 'The role is an administrator.'],
  ['AWS account', 'Whoever takes the pod takes the account.'],
] as const;

const STEPS = [
  ['Install', 'Downloads the newest release and verifies its checksum. No Go needed.', INSTALL],
  ['Set up', 'Writes a private workspace, including run.sh, offline. With no target, it checks this machine.', 'infraguard init'],
  ['Run', 'The script init just created collects a snapshot, audits it and prints where the reports are.', './infraguard-workspace/run.sh'],
] as const;

const RESULTS = [
  ['Fix in order', 'An HTML report puts remediation steps in dependency order.'],
  ['SARIF', 'SARIF 2.1.0 output. Not yet tried with GitHub code scanning.'],
  ['Honest diffs', 'An incomplete run never marks a finding as fixed.'],
  ['Accepted risk expires', 'Accept a finding for up to 90 days, with a named approval.'],
] as const;

function Command({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="cmd">
      <code>
        {/* Let long paths wrap after a slash, not mid-word. */}
        {text.split('/').map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <>/<wbr /></>}
            {part}
          </Fragment>
        ))}
      </code>
      <button type="button" onClick={copy} aria-label={copied ? 'Copied' : `Copy ${label} command`}>
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}

export function LandingPage() {
  const [fixed, setFixed] = useState(false);

  usePageMeta({
    title: 'InfraGuard: open source, authorization-first infrastructure security',
    description:
      'An Apache-2.0 Go CLI that shows its plan before it touches anything, then checks your edge, repositories, AWS, Kubernetes and hosts.',
  });

  return (
    <div className="sheet">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="min-w-0">
            <h1>See the plan before the scan</h1>
            <p className="lead">
              InfraGuard is an open source security assessment CLI that only runs what you
              authorized.
            </p>
            <Command text={INSTALL} label="install" />
            <p className="note">Needs Linux 5.6+. Apache-2.0, pre-v1.0.</p>
            <div className="actions">
              <a className="btn" href={REPO} target="_blank" rel="noopener noreferrer">
                View on GitHub
              </a>
              <Link className="btn" to="/docs">
                Read the documentation
              </Link>
            </div>
          </div>

          <div className="min-w-0">
            <figure className="fig m-0">
              <div className="fig-inner">
                <figcaption>Real output, shortened. The plan for the example config.</figcaption>
                <pre tabIndex={0} aria-label="infraguard plan output">{PLAN_OUTPUT}</pre>
              </div>
            </figure>
            <p className="dim-label">11 checks planned, nothing contacted</p>
            <div className="dim" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section className="pad band" id="demo">
        <div className="wrap">
          <h2>Watch it run</h2>
          <p className="lead">
            Refused without approval, two exposed files found, then proven fixed. A test app with fictional data.
          </p>
          <video
            className="demo"
            controls
            preload="none"
            playsInline
            width={1920}
            height={1080}
            poster="/media/infraguard-demo-poster.jpg"
            aria-label="70-second InfraGuard demo, captioned, no sound"
          >
            <source src="/media/infraguard-demo.mp4" type="video/mp4" />
            <a href="/media/infraguard-demo.mp4">Download the demo video</a>
          </video>
        </div>
      </section>

      <section className="pad">
        <div className="wrap">
          <h2>One tool from the edge to the host</h2>
          <p className="lead">
            Declare your targets in one YAML file. Each kind of check has its own rule for what it
            may touch.
          </p>
          <table>
            <thead>
              <tr>
                <th scope="col">Where</th>
                <th scope="col">What it checks</th>
                <th scope="col">How it runs</th>
                <th scope="col">What it needs from you</th>
              </tr>
            </thead>
            <tbody>
              {SURFACES.map(([where, what, how, needs]) => (
                <tr key={where}>
                  <th scope="row">{where}</th>
                  <td>{what}</td>
                  <td>{how}</td>
                  <td>{needs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pad band">
        <div className="wrap">
          <h2>It refuses before it guesses</h2>
          <div className="cols cols--4">
            {REFUSALS.map(([title, body, output]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
                <code>{output}</code>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pad" id="attack-path">
        <div className="wrap">
          <h2>One fix can break the whole chain</h2>
          <p className="lead">
            <code>infraguard correlate</code> links findings across reports and points at the fix
            that cuts the path. An illustrative example:
          </p>
          <div className="actions">
            <button type="button" className="btn btn--primary" onClick={() => setFixed((v) => !v)}>
              {fixed ? 'Put the admin role back' : 'Narrow the IAM role'}
            </button>
          </div>
          <ol className="chain">
            {CHAIN.map(([title, body], i) => {
              const state = !fixed ? 'reachable' : i === 2 ? 'fixed' : i > 2 ? 'cut off' : 'unchanged';
              return (
                <li key={title} className={fixed && i === 2 ? 'fixed' : fixed && i > 2 ? 'cut' : undefined}>
                  <span className="state">{state}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              );
            })}
          </ol>
          <p className="note" role="status">
            {fixed
              ? 'The pod still has a role, but it no longer reaches the account.'
              : 'An attacker who takes the pod can take the AWS account.'}
          </p>
        </div>
      </section>

      <section className="pad band">
        <div className="wrap">
          <h2>Running in three commands</h2>
          <ol className="steps">
            {STEPS.map(([title, body, command]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
                <Command text={command} label={title.toLowerCase()} />
              </li>
            ))}
          </ol>
          <div className="links">
            <Link to="/docs">Add domains, AWS and Kubernetes</Link>
            <Link to="/downloads">Other ways to install</Link>
          </div>
        </div>
      </section>

      <section className="pad">
        <div className="wrap">
          <h2>Results you can act on</h2>
          <div className="cols cols--4">
            {RESULTS.map(([title, body]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pad band">
        <div className="wrap split">
          <div className="min-w-0">
            <h2>Open source, read every line</h2>
            <p className="lead">
              A security tool should be inspectable. Read the code, open an issue, or send a fix.
            </p>
            <div className="actions">
              <a className="btn btn--primary" href={REPO} target="_blank" rel="noopener noreferrer">
                Star or fork on GitHub
              </a>
              <a className="btn" href={`${REPO}/issues`} target="_blank" rel="noopener noreferrer">
                Open an issue
              </a>
            </div>
            <div className="links">
              <a href={`${REPO}/blob/main/SECURITY.md`} target="_blank" rel="noopener noreferrer">
                Report a vulnerability
              </a>
              <Link to="/changelog">Changelog</Link>
              <a href="/llms.txt">llms.txt for agents</a>
            </div>
          </div>
          <dl>
            <div><dt>License</dt><dd>Apache-2.0</dd></div>
            <div><dt>Language</dt><dd>Go, shipped as one binary</dd></div>
            <div><dt>Status</dt><dd>Pre-v1.0.</dd></div>
            <div><dt>Still open</dt><dd>Independent security review, power-loss tests and formal qualification.</dd></div>
            <div><dt>It is not</dt><dd>A WAF, SIEM, EDR, exploit tool or auto-fixer.</dd></div>
          </dl>
        </div>
      </section>
    </div>
  );
}
