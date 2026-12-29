'use client';
import {useCallback,useEffect,useRef,useState,type FormEvent} from 'react';
import type {VenueListing} from '@/types';
import {nightlifeDate} from '@/lib/tourStops';

type Song={id:string;title:string;artist:string;date:string;venue:string;slug:string};
const key='singhub:guest-songs:v1';
function read():Song[]{
  const rows:unknown=JSON.parse(localStorage.getItem(key)??'[]');
  if(!Array.isArray(rows)||!rows.every(row=>row&&['id','title','artist','date','venue','slug'].every(field=>typeof row[field]==='string'))) throw Error('Invalid history');
  return rows;
}
export function GuestSongs({venues}:{venues:VenueListing[]}){
  const dialog=useRef<HTMLDialogElement>(null);
  const [songs,setSongs]=useState<Song[]>([]);
  const [error,setError]=useState('');
  const [venue,setVenue]=useState<VenueListing>();
  const [saved,setSaved]=useState<Song>();
  useEffect(()=>{
    function sync(){
      try{setSongs(read());setError('')}catch{setError('Can’t read song history. Check browser storage.')}
    }
    const slug=new URLSearchParams(location.search).get('perform');
    queueMicrotask(()=>{sync();setVenue(venues.find(v=>v.slug===slug))});
    window.addEventListener('storage',sync);
    return ()=>window.removeEventListener('storage',sync);
  },[venues]);
  useEffect(()=>{if(venue)dialog.current?.showModal()},[venue]);
  function change(update:(rows:Song[])=>Song[]){
    try{
      const next=update(read());
      localStorage.setItem(key,JSON.stringify(next));
      setSongs(next);setError('');return true;
    }catch{setError('Changes weren’t saved. Check browser storage and try again.');return false}
  }
  function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!venue||saved)return;
    const form=new FormData(event.currentTarget);
    const title=String(form.get('title')).trim();
    if(!title){setError('Enter a song title.');return}
    const song={id:crypto.randomUUID(),title,artist:String(form.get('artist')).trim(),date:String(form.get('date')),venue:venue.venueName,slug:venue.slug};
    if(change(rows=>[song,...rows])){
      setSaved(song);
      const url=new URL(location.href);
      url.searchParams.delete('perform');
      url.hash="guest-songs";
      history.replaceState(history.state,'',url);
    }
  }
  const reveal=useCallback((node:HTMLElement|null)=>{if(node&&location.hash==='#guest-songs')node.scrollIntoView()},[]);
  return <>
    {venue&&<dialog ref={dialog} className="account-service-dialog" aria-labelledby="guest-song-title">
      <div className="modal-shell">
        <header className="modal-head"><strong id="guest-song-title">{saved?'Saved on this device':'What did you sing?'}</strong>
          <a className="icon-button" aria-label="Back to venue" href={'/venues/'+venue.slug}>×</a></header>
        {saved?<div className="panel account-service-form" role="status">
          <strong style={{overflowWrap:'anywhere'}}>{saved.title}</strong><p>{venue.venueName} · {saved.date}</p>
          <button type="button" className="button primary" onClick={()=>{
            dialog.current?.close();
            setVenue(undefined);
            setSaved(undefined);
            document.getElementById("guest-songs")?.scrollIntoView({block:"start"});
          }}>See my songs</button>
          <a className="button" href={'/venues/'+venue.slug}>Back to venue</a>
        </div>:<form className="panel account-service-form" onSubmit={submit}>
          <strong>{venue.venueName}</strong>
          <label>Song title<input className="account-service-input" name="title" maxLength={180} required/></label>
          <label>Artist (optional)<input className="account-service-input" name="artist" maxLength={180}/></label>
          <label>Night you sang<input className="account-service-input" type="date" name="date" defaultValue={nightlifeDate()} max={new Date().toLocaleDateString('sv-SE',{timeZone:'America/Los_Angeles'})} required/></label>
          <p className="free-rule">Anyone using this browser can see these songs. Sign in before logging to earn a star.</p>
          {error&&<p role="alert">{error}</p>}
          <button className="button primary">Save on this device</button>
          <button type="button" className="button" onClick={()=>{dialog.current?.close();document.querySelector<HTMLInputElement>('.email-entry input')?.focus()}}>Sign in instead</button>
        </form>}
      </div>
    </dialog>}
    {(songs.length>0||error)&&<section className="device-picks" id="guest-songs" ref={reveal}>
      <h2>My songs</h2><p>Only in this browser. Clearing browser data deletes these songs.</p>
      {error&&<p role="alert">{error}</p>}
      <ul>{songs.map(song=><li key={song.id}><span style={{overflowWrap:'anywhere'}}><strong>{song.title}</strong>{song.artist&&' · '+song.artist}<br/>{song.venue} · {song.date}</span>
        <button type="button" aria-label={'Remove '+song.title} onClick={()=>{if(confirm('Remove this performance from this browser?'))change(rows=>rows.filter(row=>row.id!==song.id))}}>Remove</button></li>)}</ul>
    </section>}
  </>;
}
