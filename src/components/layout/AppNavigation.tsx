"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {SignInSheet} from "@/components/night/EmailEntry";
import {useEffect,useRef,useState} from "react";
import {usePicks} from "@/components/night/Picks";
import styles from "./AppNavigation.module.css";

const mobileDestinations = [
  { href: "/discover", label: "Discover", icon: "search" },
  { href: "/singboard", label: "SingBOARD", icon: "dashboard" },
  { href: "/hosts", label: "KJs", icon: "mic" },
  { href: "/account", label: "My SingHUB", icon: "account_circle" },
];

const destinations = [
  { href: "/discover", label: "Discover", icon: "search" },
  { href: "/find-karaoke", label: "Venues", icon: "location_on" },
  { href: "/backyard", label: "The Backyard", icon: "local_activity" },
  { href: "/hosts", label: "KJs", icon: "mic" },
  { href: "/singboard", label: "SingBOARD", icon: "dashboard" },
];
function AccountIcon(){return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="3"/><path d="M5.5 18c1-4.5 12-4.5 13 0"/></svg>;}

function NavIcon({name}:{name:string}){
  const paths:Record<string,string>={
    dashboard:'M3 3h7v9H3zM14 3h7v5h-7zM3 16h7v5H3zM14 12h7v9h-7z',
    search:'M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M15.5 15.5 21 21',
    location_on:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z',
    local_activity:'M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6V5Zm11 1v1m0 4v2m0 4v1',
    mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0V5Zm-4 6a7 7 0 0 0 14 0m-7 7v4m-3 0h6',
    menu:'M4 6h16M4 12h16M4 18h16'
  };
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" aria-hidden="true"><path d={paths[name]}/></svg>;
}

export function AppNavigation() {
  const pathname = usePathname();
  const desktopMoreRef = useRef<HTMLDetailsElement>(null);
  const mobileMoreRef = useRef<HTMLDetailsElement>(null);
  const {owner,device}=usePicks();
  const guestPicks=owner===null&&device.length>0;
  const authStatus=owner===undefined?"checking":owner?"signed-in":"signed-out";
  useEffect(() => {
    // A menu should not float over the page after the visitor starts
    // scrolling/swiping the content behind it.
    const dismissOutsideMenu = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      for (const ref of [desktopMoreRef, mobileMoreRef]) {
        const menu = ref.current;
        if (menu?.open && !menu.contains(target)) menu.open = false;
      }
    };
    document.addEventListener("scroll", dismissOutsideMenu, true);
    document.addEventListener("touchmove", dismissOutsideMenu, {passive:true});
    document.addEventListener("pointerdown", dismissOutsideMenu);
    return () => {
      document.removeEventListener("scroll", dismissOutsideMenu, true);
      document.removeEventListener("touchmove", dismissOutsideMenu);
      document.removeEventListener("pointerdown", dismissOutsideMenu);
    };
  }, []);
  useEffect(() => {
    if (desktopMoreRef.current) desktopMoreRef.current.open = false;
    if (mobileMoreRef.current) mobileMoreRef.current.open = false;
  }, [pathname]);
  const accountHref=guestPicks?"/account#device-picks":authStatus==="signed-out"?"/account?signin=1":"/account";
  const accountLabel=guestPicks?"My picks":authStatus==="signed-out"?"Sign in":"My SingHUB";
  function active(href: string) {
    if (href === "/singboard" && pathname.startsWith("/events/")) return true;
    if (href === "/find-karaoke") return pathname === href || pathname.startsWith("/venues/") || pathname === "/places";
    return pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
  }
  const accountActive = pathname === "/account";
  const [entry,setEntry]=useState<{path:string;destination:string}|null>(null);
  const showSignIn=authStatus==="signed-out"&&!guestPicks;
  const inPlace=showSignIn && (["/","/discover","/find-karaoke","/hosts"].includes(pathname) || /^\/(hosts|venues)\/[a-zA-Z0-9_-]+$/.test(pathname));
  function startEntry(event:{preventDefault:()=>void}) {
    if(!showSignIn) return;
    if(accountActive) {
      const field=document.querySelector<HTMLInputElement>('.email-entry input');
      if(field) { event.preventDefault(); window.scrollTo({top:0,behavior:"instant"}); field.focus(); }
      return;
    }
    if(!inPlace) return;
    event.preventDefault();
    // Only pass public navigation context. Never forward unrelated URL parameters into email.
    const params=new URLSearchParams(location.search);
    const next=new URL(pathname,location.origin);
    if(pathname==='/discover'||pathname==='/find-karaoke') {
      for(const name of ['q','when','plus','day','type','neighborhood']) {
        const value=params.get(name);
        if(value) next.searchParams.set(name,value.slice(0,120));
      }
      if(pathname==='/discover') {
        if(document.querySelector('[data-mode=week][aria-pressed=true]')) next.searchParams.set('when','week');
        else next.searchParams.delete('when');
        if(document.querySelector('.karaoke-plus-toggle[aria-pressed=true]')) next.searchParams.set('plus','1');
        else next.searchParams.delete('plus');
        next.hash='lineup';
      }
    }
    setEntry({path:pathname,destination:pathname==='/'?'/account':next.pathname+next.search+next.hash});
  }
  const joinMenu = <details className={styles.join}>
    <summary>Join SingHUB</summary>
    <Link href="/account">Singers</Link>
    <Link href="/venues/premium">Venues</Link>
    <Link href="/hosts">KJs &amp; Hosts</Link>
    <Link href="/hotel">Hotels</Link>
    <Link href="/submit-listing">Submit a Listing</Link>
  </details>;
  const installAction = <button type="button" className={styles.install} onClick={event=>{
    event.currentTarget.closest('details')?.removeAttribute('open');
    window.dispatchEvent(new Event('singhub:request-install'));
  }}>Add to Home Screen</button>;
  return <>
    <header className={styles.header} data-app-navigation="">
      <Link href="/" className={styles.brand} aria-label="SingHUB home"><Image src="/images/SingHUB-canonical-wordmark.png" width={128} height={43} loading="eager" alt="SingHUB" /></Link>
      <nav className={styles.primary} aria-label="Primary">{destinations.map(item => <Link key={item.href} href={item.href} className={item.href==="/backyard"?styles.backyardLink:undefined} aria-current={active(item.href) ? "page" : undefined}>{item.label}</Link>)}<details ref={desktopMoreRef} className={styles.more}><summary>More</summary><div className={styles.moreMenu}><a href="https://whiteinkcreates.com/pages/singhub-merch-table">Merch Table</a><Link href="/plan-karaoke">Plan an Event</Link><Link href="/hire-a-kj">Hire a KJ</Link>{joinMenu}{!['/oregon','/admin','/auth','/scout'].some(prefix=>pathname===prefix||pathname.startsWith(prefix+'/'))&&<a href="#band-notes" onClick={event=>{event.preventDefault();if(desktopMoreRef.current)desktopMoreRef.current.open=false;if(mobileMoreRef.current)mobileMoreRef.current.open=false;window.dispatchEvent(new Event('singhub:open-tour'));}}>Show me around</a>}{installAction}<Link href="/support">Help & Report a Problem</Link></div></details></nav>
      <Link href={accountHref} onNavigate={startEntry} aria-haspopup={inPlace?"dialog":undefined} className={styles.account} aria-label={guestPicks?"My picks":authStatus==="signed-out"?"Sign in to My SingHUB":"My SingHUB account"} aria-current={accountActive ? "page" : undefined}><span>{accountLabel}</span><i className="material-symbols-rounded" aria-hidden="true"><AccountIcon/></i></Link>
    </header>
    <nav className={styles.mobile} aria-label="Mobile navigation">{mobileDestinations.map(item => (
      <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined}>
        <i aria-hidden="true">{item.icon==="account_circle"?<AccountIcon/>:<NavIcon name={item.icon}/>}</i>
        <span>{item.label}</span>
      </Link>
    ))}<details ref={mobileMoreRef} className={styles.mobileMore}><summary><i className="material-symbols-rounded" aria-hidden="true"><NavIcon name="menu"/></i><span>More</span></summary><div className={styles.mobileMoreMenu} onClick={event=>{if((event.target as Element).closest('a'))mobileMoreRef.current?.removeAttribute('open')}}><a href="https://whiteinkcreates.com/pages/singhub-merch-table">Merch Table</a><Link href="/find-karaoke">Venues</Link><Link href="/backyard">The Backyard</Link><Link href="/plan-karaoke">Plan an Event</Link><Link href="/hire-a-kj">Hire a KJ</Link>{joinMenu}{!['/oregon','/admin','/auth','/scout'].some(prefix=>pathname===prefix||pathname.startsWith(prefix+'/'))&&<a href="#band-notes" onClick={event=>{event.preventDefault();if(desktopMoreRef.current)desktopMoreRef.current.open=false;if(mobileMoreRef.current)mobileMoreRef.current.open=false;window.dispatchEvent(new Event('singhub:open-tour'));}}>Show me around</a>}{installAction}<Link href="/support">Help & Support</Link></div></details></nav>
    {inPlace && entry?.path===pathname && <SignInSheet destination={entry.destination} close={()=>setEntry(null)}/>}
  </>;
}
