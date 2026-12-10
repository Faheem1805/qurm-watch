import { useReports } from '../hooks.js';
import { ReportsMap } from '../components/LeafletMap.jsx';

export function MapScreen() {
  const reports = useReports();
  return (
    <div className="screen map-screen">
      <div className="legend">
        <span><i className="dot open" />Open</span>
        <span><i className="dot assigned" />Assigned</span>
        <span><i className="dot cleared" />Cleared</span>
        <span><i className="dot high" />High priority (big, dark ring)</span>
      </div>
      {reports && reports.length === 0 && (
        <p className="map-empty">No reports yet. <a href="#/report">Report debris</a> or load demo data in the <a href="#/dashboard">dashboard</a>.</p>
      )}
      <ReportsMap reports={reports} />
    </div>
  );
}

export function Home() {
  const reports = useReports();
  const open = reports?.filter((r) => r.status !== 'cleared').length ?? 0;
  return (
    <div className="screen">
      <div className="home-top">
      <section className="hero">
        <h1>Report it. Find it again. Prove it is gone.</h1>
        <p>Litter and abandoned fishing gear get caught in the mangrove roots of Al Mirfa lagoon. Qurm Watch helps crews find the exact item that was reported and prove it was removed.</p>
      </section>
      <div className="actions">
        <a className="action primary" href="#/report"><b>Report debris</b><span>Photo, mark it, location</span></a>
        <a className="action" href="#/map"><b>Map</b><span>{reports ? `${open} not yet cleared` : '…'}</span></a>
        <a className="action" href="#/dashboard"><b>Dashboard</b><span>Assign crews, export</span></a>
        <a className="action" href="#/about"><b>About</b><span>How it works</span></a>
      </div>
      </div>
      <HowItWorks />
      <p className="muted small">Prototype: data is stored on this device only.</p>
    </div>
  );
}

function HowItWorks() {
  return (
    <section className="card">
      <h2>How it works</h2>
      <ol className="steps">
        <li><b>Report it.</b> A close-up photo with the debris marked, a wide landmark photo, GPS and compass direction.</li>
        <li><b>Find it again.</b> Find mode gives the crew live distance and direction, then overlays the original photo on the camera so they can line up the exact viewpoint.</li>
        <li><b>Prove it is gone.</b> The crew takes an “after” photo from the same spot and records items and kg removed. Before/after are stored side by side.</li>
      </ol>
    </section>
  );
}

export function About() {
  return (
    <div className="screen">
      <h1 className="title">About Qurm Watch</h1>
      <section className="card">
        <h2>The problem</h2>
        <p>“Qurm” is the Arabic name for the grey mangrove. In Al Mirfa lagoon, plastic and abandoned fishing gear (nets, gargoor traps, line) get caught in the roots. Fishing gear is the most dangerous: it entangles turtles and dugongs. Sightings are easy to photograph but hard to act on: a photo and a pin are often not enough for a crew to find the same item later among similar-looking roots, and there is rarely proof that it was removed.</p>
      </section>
      <div className="about-cols">
      <div>
      <HowItWorks />
      <section className="card">
        <h2>What already exists</h2>
        <ul className="plain">
          <li><b>Sahim (Environment Agency – Abu Dhabi)</b>: lets the public report environmental issues.</li>
          <li><b>Clean Swell (Ocean Conservancy)</b>: logs litter items collected during clean-ups.</li>
        </ul>
        <p><b>How Qurm Watch differs:</b> we focus on the step after the report — helping a crew <em>find the exact item again</em> (distance, bearing, compass heading and a photo overlay to match the viewpoint) and <em>prove removal</em> with a before/after photo pair from the same spot. Fishing gear is prioritised automatically.</p>
      </section>
      </div>
      <div>
      <section className="card">
        <h2>Prototype status</h2>
        <ul className="plain">
          <li>Data is stored on this device (IndexedDB). A shared online database is the next step.</li>
          <li>Debris is marked by hand. AI-assisted marking is planned, not built.</li>
          <li>Demo data is clearly labelled DEMO and uses generated images. No real statistics are shown.</li>
        </ul>
      </section>
      <section className="card">
        <h2>Team</h2>
        <p>Team CyberSound — Tatweer Hackathon Edition 2 (Environment track, Al Dhafra).</p>
        <p className="muted small">Map data © OpenStreetMap contributors.</p>
      </section>
      </div>
      </div>
    </div>
  );
}
