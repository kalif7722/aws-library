"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ServiceProviderNav from "../components/ServiceProviderNav";
import { assetUrl } from "../../lib/asset-url";
import AwsDeepZoomVisual from "../services/AwsDeepZoomVisual";
import { el10UpgradeAssets } from "../lib/el10-upgrades";
import "../components/AzureLibrary.css";
import AzureServiceLearningDetails, { azureServiceSummary } from "../components/AzureServiceLearningDetails";
import { azureAssetPaths, azureBranches, azureUniqueServices, type AzureService } from "../azure-data";

const ready = (service: AzureService) => service.status.toLowerCase().startsWith("completed");
const azureR2Base = "https://pub-a5e11688cacf4195a0d3c6afe384eb56.r2.dev";

const azureAssetUrl = (path: string) => {
  const configured = assetUrl(path);
  return configured === path ? azureR2Base + path : configured;
};

const compactAzureMenuSummary = (serviceName: string) => {
  const summary = azureServiceSummary(serviceName)
    .replace(/^(a|an|the)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();
  const sentence = summary.split(/[.!?]/)[0] || summary;
  const words = sentence.split(" ");
  const compact = words.slice(0, 8).join(" ").replace(/[,:;]$/, "");
  return words.length > 8 ? compact + "…" : compact;
};

type SearchEntry = { service: AzureService; branchTitle: string; branchIndex: number };

export default function AzureServicesPage() {
  const searchParams = useSearchParams();
  const [selectedSlug, setSelectedSlug] = useState(azureUniqueServices[0]?.slug || "");
  const [selectedBranchIndex, setSelectedBranchIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [menuCollapsed, setMenuCollapsed] = useState(false);
  const [visualVisible, setVisualVisible] = useState(true);
  const [openedBranches, setOpenedBranches] = useState<number[]>([0]);

  const selected = azureUniqueServices.find((service) => service.slug === selectedSlug) || azureUniqueServices[0];
  const branch = azureBranches[selectedBranchIndex] || azureBranches[0];
  const searchEntries = useMemo<SearchEntry[]>(
    () => azureBranches.flatMap((item, branchIndex) => item.services.map((service) => ({ service, branchTitle: item.title, branchIndex }))),
    [],
  );
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchEntries
      .filter(({ service, branchTitle }) => (service.name + " " + branchTitle + " " + service.slug + " " + service.status).toLowerCase().includes(q))
      .slice(0, 16);
  }, [query, searchEntries]);
  const imageCandidates = selected ? azureAssetPaths(selected) : [];
  const imagePath = imageCandidates[0] || "";
  const upgradedImagePath = imageCandidates.map((path) => el10UpgradeAssets[path]).find(Boolean);
  const exclusiveUpgrade = Boolean(upgradedImagePath);
  const currentImage = imagePath ? azureAssetUrl(upgradedImagePath ?? imagePath) : "";
  const hasImage = Boolean(selected && currentImage);

  useEffect(() => {
    const requestedSlug = searchParams.get("service");
    if (!requestedSlug) return;
    const requested = azureUniqueServices.find((service) => service.slug === requestedSlug);
    if (!requested) return;
    setSelectedSlug(requested.slug);
    const requestedBranch = azureBranches.findIndex((item) => item.services.some((service) => service.slug === requested.slug));
    if (requestedBranch >= 0) {
      setSelectedBranchIndex(requestedBranch);
      setOpenedBranches((current) => current.includes(requestedBranch) ? current : [...current, requestedBranch]);
    }
  }, [searchParams]);

  useEffect(() => {
    setVisualVisible(true);
  }, [selectedSlug]);


  const choose = (service: AzureService, branchIndex = selectedBranchIndex) => {
    setSelectedSlug(service.slug);
    setSelectedBranchIndex(branchIndex);
    setQuery("");
    setOpenedBranches((current) => current.includes(branchIndex) ? current : [...current, branchIndex]);
  };

  const chooseSearchResult = (entry: SearchEntry) => choose(entry.service, entry.branchIndex);

  return <main className="workspace azure-workspace">
    <ServiceProviderNav current="azure"/>

    <div className={"azure-shell" + (menuCollapsed ? " rail-collapsed" : "")}>
      <aside className={"azure-branch-rail" + (menuCollapsed ? " collapsed" : "")} aria-label="Azure service branches">
        <div className="azure-menu-heading"><span>Azure branches</span><button type="button" onClick={() => setMenuCollapsed((collapsed) => !collapsed)} aria-label={menuCollapsed ? "Expand branch menu" : "Collapse branch menu"}>{menuCollapsed ? "›" : "‹"}</button></div>
        {!menuCollapsed && <>
          <div className="azure-branch-list">{azureBranches.map((item, branchIndex) => { const expanded = openedBranches.includes(branchIndex); return <section className="azure-branch-menu-item" key={item.title}><button type="button" className="azure-branch-trigger" aria-expanded={expanded} aria-controls={`azure-branch-${branchIndex}`} onClick={() => setOpenedBranches((current) => current.includes(branchIndex) ? current.filter((index) => index !== branchIndex) : [...current, branchIndex])}><span>{expanded ? "⌄" : "›"} {item.title}</span><small>{item.services.length}</small></button>{expanded && <div className="azure-inline-services" id={`azure-branch-${branchIndex}`}>{item.services.map((service) => { const summary = compactAzureMenuSummary(service.name); return <button className={service.slug === selectedSlug ? "selected" : ""} type="button" aria-current={service.slug === selectedSlug ? "page" : undefined} key={item.title + "-" + service.slug} onClick={() => choose(service, branchIndex)}><strong>{service.name}</strong><span title={azureServiceSummary(service.name)}>{summary}</span></button>; })}</div>}</section>; })}</div>
        </>}
      </aside>

      <section className="azure-main-pane">
        <header className="azure-toolbar">
          <div className="service-search azure-search">
            <span>Search all Azure services</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search service or branch…" aria-label="Search all Azure services and branches" />
            {searchResults.length > 0 && <div className="search-results" role="listbox" aria-label="Azure search results">
              {searchResults.map((entry) => <button type="button" key={entry.branchTitle + "-" + entry.service.slug} onClick={() => chooseSearchResult(entry)} role="option"><span>{entry.service.name}</span><small>{entry.branchTitle} · {ready(entry.service) ? "Visual available" : "Visual pending"}</small></button>)}
            </div>}
          </div>
          <div className="progress"><strong>{azureUniqueServices.length}</strong><span>unique services mapped</span></div>
        </header>

        {selected && <article className="viewer azure-viewer" style={{ "--service-accent": "#0078d4" } as React.CSSProperties}>
          <div className="viewer-head"><div><p>Selected Azure service</p><h2>{selected.name}</h2><small className="azure-branch-context">{branch?.title}</small></div><div className="azure-viewer-actions"><span className={"azure-status " + (hasImage ? "ready" : "pending")}>{hasImage ? "Visual available" : "Visual pending"}</span><button type="button" className="visual-toggle" onClick={() => { setVisualVisible((visible) => !visible); }}>{visualVisible ? "Hide visual ↑" : "Show visual ↓"}</button></div></div>
          <section className="azure-el10-section" aria-label={selected.name + " visual"}><div className="azure-el10-heading"><div><p>EL10 SERVICE VISUAL</p><span>Scroll to zoom, drag to pan, or open full screen.</span></div></div>{visualVisible && (hasImage ? <AwsDeepZoomVisual key={selected.slug} source={currentImage} fallbackSource={exclusiveUpgrade ? currentImage : azureAssetUrl(imagePath)} fallbackSources={exclusiveUpgrade ? [] : imageCandidates.slice(1).map(azureAssetUrl)} label={selected.name + " Azure study visual"} /> : <div className="azure-pending-card"><strong>{ready(selected) ? "Visual is being connected" : "Visual not ready yet"}</strong><p>This service remains available in the branch menu. Its guide will appear as soon as a matching R2 image is available.</p></div>)}</section>
          <p className="viewer-note">Choose any branch from the left rail or search globally. Use the zoom controls or full screen to study the visual.</p>
        <AzureServiceLearningDetails serviceName={selected.name} /></article>}
      </section>
    </div>

  </main>;
}
