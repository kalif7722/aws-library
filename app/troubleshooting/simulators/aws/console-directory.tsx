"use client";

import { useState } from "react";
import { AWS_SERVICE_DIRECTORY, type AwsServiceDirectoryEntry } from "./service-directory";
import "./console-home.css";

const catalog = AWS_SERVICE_DIRECTORY.filter(service => service.kind !== "console-page")
  .sort((first, second) => first.name.localeCompare(second.name));
const categories = [...new Set(catalog.map(service => service.category))].sort();

export function findConsoleServices(query: string, category = "All services") {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.filter(service => {
    const text = [service.name, service.category, service.description].join(" ").toLowerCase();
    return (category === "All services" || category === service.category) && terms.every(term => text.includes(term));
  });
}

type Props = {
  favorites: string[];
  recent: string[];
  openService: (service: AwsServiceDirectoryEntry) => void;
  toggleFavorite: (name: string) => void;
};

export function ConsoleDirectory({ favorites, recent, openService, toggleFavorite, query = "" }: Props & { query?: string }) {
  const [view, setView] = useState("All services");
  const [category, setCategory] = useState("All services");
  const filtered = findConsoleServices(query, query.trim() ? "All services" : category);
  const orderedNames = view === "Favorites" ? favorites : recent;
  const visible = query.trim() || view === "All services" ? filtered : orderedNames.flatMap(name => {
    const item = catalog.find(service => service.name === name);
    return item ? [item] : [];
  });

  return <section className="console-directory" aria-label="Service directory">
    {!query.trim() && <div className="console-directory-controls">
      <nav aria-label="Service lists">
        {["Recently visited", "Favorites", "All applications", "All services"].map(item =>
          <button type="button" key={item} aria-pressed={view === item} onClick={() => setView(item)}>{item}</button>)}
      </nav>
      {view === "All services" && <label>Service category <select value={category} onChange={event => setCategory(event.target.value)}>
        {["All services", ...categories].map(item => <option key={item}>{item}</option>)}
      </select></label>}
    </div>}
    {!query.trim() && view === "All applications" ? <div className="console-directory-entry">
      <div><strong>Payments API</strong><small>Preloaded SAP-C02 training application</small></div>
      <a href="/troubleshooting/simulators/aws/sap">Open application lab</a>
    </div> : <>
      {visible.length ? <ul className="console-directory-list">{visible.map(service => <li key={service.name} className="console-directory-entry">
        <div>{service.implemented ? <button type="button" className="console-directory-open" onClick={() => openService(service)}>{service.name}</button> : <strong>{service.name}</strong>}
          <small>{service.category} · {service.implemented ? "Simulator available" : "Catalog only"}</small></div>
        <button type="button" aria-label={"Favorite " + service.name} aria-pressed={favorites.includes(service.name)}
          onClick={() => toggleFavorite(service.name)}>{favorites.includes(service.name) ? "★" : "☆"}</button>
      </li>)}</ul> : <p role="status">{query.trim() ? "No matching services." : view === "Favorites" ? "No favorites yet. Add a service from All services." : "Open a service to start your history."}</p>}
    </>}
  </section>;
}
