import type {HostProfile} from "@/types";

// Direct-link review only. Active directory data always wins for the same slug.
export const steveReview: HostProfile = {
  hostId: "steve-conwai",
  slug: "steve-conwai",
  hostName: "Steve Conwai",
  publicDisplayName: "Steve Conwai",
  status: "review",
  profileCompletionLevel: "basic",
  featured: false,
  entityType: "individual",
  primaryAreas: ["Gaslamp Quarter", "San Diego"],
  vibeTags: [],
  profileImageUrl: "/images/hosts/steve-conwai/portrait.webp",
  profileImagePosition: "center",
  gallery: [
    {url:"/images/hosts/steve-conwai/portrait.webp", alt:"Steve Conwai in a white sweatshirt"},
    {url:"/images/hosts/steve-conwai/outdoor.webp", alt:"Steve Conwai outdoors in a black cap"},
    {url:"/images/hosts/steve-conwai/dj.webp", alt:"Steve Conwai at the DJ decks with headphones"},
    {url:"/images/hosts/steve-conwai/mic.webp", alt:"Steve Conwai smiling with a microphone"},
  ],
  bio: "Steve Conwai is a San Diego artist and DJ, running the mic 5 nights a week at Gaslamplighter. Ask him what he loves about the room and he’ll tell you about the sound system and the cocktails. He’s also been on the lineup for Real Friends at the club on Market Street.",
  schedule: {Monday:[], Tuesday:[], Wednesday:[], Thursday:[], Friday:[], Saturday:[], Sunday:[]},
};

export const steveMusic = {
  intro: "Know Steve from Gaslamplighter? On the ride home, give him the next three songs.",
  artistUrl: "https://music.apple.com/us/artist/steve-conwai/1689509073",
  tracks: [
    {name:"Futon", href:"https://music.apple.com/us/album/futon-single/1726048731"},
    {name:"Rage Room", href:"https://music.apple.com/us/album/rage-room-single/1718434198"},
    {name:"I Wanted to Write a Love Song", href:"https://music.apple.com/us/album/i-wanted-to-write-a-love-song-single/1773024831"},
  ],
};

export const steveVenue = {
  slug:"gaslamplighter",
  name:"Gaslamplighter",
  address:"536 Market St · San Diego",
  hours:"Tuesday through Sunday · 9 PM to last call",
};
