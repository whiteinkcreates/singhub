"use client";
import { useEffect, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { SingHubBasemap, MapThemeControl } from "@/components/map/SingHubBasemap";
import { createVenueMapPin } from "@/components/map/venuePin";
import { holidayStatus, evidenceStatus, type OregonPoint } from "./OregonVenueExplorer";

function Fit({points}:{points:OregonPoint[]}) {
  const map=useMap();
  useEffect(()=>{
    const bounds=L.latLngBounds(points.map(p=>L.latLng(p.latitude,p.longitude)));
    map.fitBounds(bounds,{padding:[32,32],maxZoom:16,animate:false});
  },[map,points]);
  return null;
}
export default function OregonMapClient({points,holidayOnly}:{points:OregonPoint[];holidayOnly:boolean}) {
  const [theme,setTheme]=useState<"night"|"street">("night");
  if (!points.length) return null;
  return <div className="relative isolate overflow-hidden rounded-2xl border border-slate-700">
    <MapContainer center={[points[0].latitude,points[0].longitude]} zoom={12} scrollWheelZoom={false} className="h-[min(65vh,36rem)] min-h-[320px] w-full bg-slate-900" aria-label="Central Oregon karaoke venue map">
      <SingHubBasemap theme={theme}/>
      <MapThemeControl theme={theme} onChange={setTheme}/>
      <Fit points={points}/>
      {points.map(({venue,latitude,longitude,notices})=><Marker key={venue.id} position={[latitude,longitude]} title={venue.name} alt={venue.name} icon={createVenueMapPin(venue.name,venue.kind,venue.kind==="Private rooms")}>
        <Popup>
          <div className="max-w-[220px] text-slate-900">
            <strong className="block text-base">{venue.name}</strong>
            <span className="block text-xs">{venue.address}</span>
            {!holidayOnly && <><p><strong>{evidenceStatus[venue.evidence] ?? "Unverified"}</strong><br/>{venue.schedule}</p><p className="text-xs">Regular schedule, not holiday confirmation.</p></>}
            {notices.map(h=><p key={h.id}><strong>Dec {h.date.slice(-2)} · {holidayStatus[h.status] ?? "Unverified"}</strong><br/>{h.time}<br/>{h.note}</p>)}
            <a href={`/oregon/venues/${venue.id}`}>Venue profile</a>{" · "}
            <a data-analytics-event="oregon_directions_click" data-venue-slug={venue.id} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.name+" "+venue.address)}`} target="_blank" rel="noreferrer">Directions</a>
          </div>
        </Popup>
      </Marker>)}
    </MapContainer>
  </div>;
}
