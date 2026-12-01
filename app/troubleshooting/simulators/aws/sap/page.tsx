"use client";

import { useEffect, useState } from "react";
import {
  setAwsInstanceState,
  updateAwsTargetGroupHealthCheck,
  type AwsLabState,
} from "../engine";
import { createSapArchitecture, inspectSapArchitecture } from "./architecture";
import "./sap.css";

const storageKey = "visual-cloud:sap-payments:v1";
const views = ["Architecture", "Targets", "Health checks"] as const;
type View = (typeof views)[number];

export default function SapPaymentsLab() {
  const [account, setAccount] = useState(createSapArchitecture);
  const [view, setView] = useState<View>("Architecture");
  const [path, setPath] = useState("/health");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const previous: AwsLabState = JSON.parse(saved);
        if (previous.instance && Array.isArray(previous.targetGroups)) {
          setAccount(previous);
          setPath(inspectSapArchitecture(previous).group?.healthCheckPath ?? "/health");
        }
      }
    } catch {
      // The lab remains usable when browser storage is disabled.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, JSON.stringify(account)); } catch {}
  }, [account, ready]);

  const architecture = inspectSapArchitecture(account);

  function reset() {
    setAccount(createSapArchitecture());
    setPath("/health");
    setMessage("Baseline restored.");
    setConfirmReset(false);
  }

  return <main className="sap-workspace">
    <nav className="sap-links" aria-label="Lab navigation">
      <a href="/">Visual Cloud Learning</a>
      <a href="/troubleshooting/simulators/aws">AWS simulator</a>
    </nav>
    <header className="sap-hero">
      <p>SAP-C02 · Resilience lab</p>
      <h1>Payments API across two Availability Zones</h1>
      <p>Stop one EC2 target and observe service continuity. Restore it, then change the shared health check path to explore a failure that affects both zones.</p>
    </header>
    <section className="sap-status" aria-label="Architecture health" aria-live="polite">
      <strong>{architecture.available ? "Application available" : "Application unavailable"}</strong>
      <span>{architecture.redundant ? "Two serving Availability Zones" : "Fewer than two serving Availability Zones"}</span>
      <span>Route 53 {architecture.dns ? "resolves to the ALB" : "routing issue"}</span>
    </section>
    <nav className="sap-views" aria-label="Lab views">
      {views.map(item => <button type="button" key={item} aria-pressed={view === item} onClick={() => {setView(item); setMessage("");}}>{item}</button>)}
    </nav>
    <section className="sap-panel" aria-label={view}>
      {view === "Architecture" && <>
        <h2>Request path</h2>
        <ol>
          <li><strong>Route 53</strong> resolves <code>api.example.com</code> to the Application Load Balancer.</li>
          <li><strong>Application Load Balancer</strong> accepts HTTPS on port 443 across two public subnets.</li>
          <li><strong>EC2 target group</strong> forwards HTTP on port 8080 to targets in two private subnets.</li>
          <li><strong>Amazon RDS for PostgreSQL</strong> uses a private endpoint on TCP 5432. The exercise models application connectivity to that endpoint.</li>
        </ol>
        <p>Start with <strong>Targets</strong>. Stop one instance, check availability, then start it again.</p>
      </>}
      {view === "Targets" && <>
        <h2>Registered targets</h2>
        <div className="sap-table"><table>
          <thead><tr><th>Instance</th><th>Availability Zone</th><th>Target health</th><th>Database path</th><th>Instance state</th></tr></thead>
          <tbody>{architecture.checks.map(({ target, healthy, database }) => <tr key={target.id}>
            <th scope="row">{target.name}</th><td>{target.availabilityZone}</td><td>{healthy ? "Healthy" : "Unhealthy"}</td>
            <td>{database ? "Reachable" : "Unavailable"}</td>
            <td><button disabled={!ready} type="button" onClick={() => {
              const next = target.state === "running" ? "stopped" : "running";
              setAccount(current => setAwsInstanceState(current, target.id, next));
              setMessage(target.name + " is " + next + ".");
            }}>{target.state === "running" ? "Stop instance" : "Start instance"}<span className="sap-sr"> {target.name}</span></button></td>
          </tr>)}</tbody>
        </table></div>
      </>}
      {view === "Health checks" && <form onSubmit={event => {
        event.preventDefault();
        if (!architecture.group) return;
        const result = updateAwsTargetGroupHealthCheck(account, architecture.group.id, path);
        setAccount(result.state);
        setMessage(result.error ?? "Health check settings saved.");
      }}>
        <h2>Health check settings</h2>
        <p>Protocol HTTP · Target port 8080 · Success code 200</p>
        <label htmlFor="sap-health-path">Health check path</label>
        <input id="sap-health-path" value={path} onChange={event => setPath(event.target.value)} required />
        <button type="submit" disabled={!ready}>Save changes</button>
        <p>Compare <code>/health</code> with <code>/ready</code>. Both targets use the same target group setting.</p>
      </form>}
      <p role="status">{message}</p>
    </section>
    <footer className="sap-footer">
      <span>Simulation state is saved in this browser. No resources are provisioned in AWS.</span>
      {confirmReset ? <div><button type="button" onClick={reset}>Confirm reset</button> <button type="button" onClick={() => setConfirmReset(false)}>Cancel</button></div>
        : <button type="button" disabled={!ready} onClick={() => setConfirmReset(true)}>Reset architecture</button>}
    </footer>
  </main>;
}
