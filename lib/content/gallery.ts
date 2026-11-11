/**
 * The photos carried over from the old Kelex site. The files live in
 * /public/gallery. In normal running the gallery reads the admin Photos
 * library (where these same photos are listed); this list is the fallback
 * shown only when the database cannot be reached.
 */
export type StaticGalleryPhoto = { file: string; alt: string; caption: string };

export const OLD_SITE_GALLERY: StaticGalleryPhoto[] = [
  { file: "gallery-ghana-office.jpg", alt: "Kelex Transport Ltd ticketing office in Accra, Ghana", caption: "Ghana Office, Accra" },
  { file: "gallery-nigeria-1.jpg", alt: "Kelex Transport Ltd ticketing office in Lagos, Nigeria", caption: "Nigeria Office, Lagos" },
  { file: "gallery-nigeria-2.jpg", alt: "Kelex Transport Ltd ticketing office, Lagos, Nigeria", caption: "Nigeria Office, Lagos, Ticketing" },
  { file: "gallery-route-map.jpg", alt: "Kelex Transport Ltd ECOWAS route map for Ghana, Togo, Benin, Nigeria", caption: "Our Route: Ghana · Togo · Benin · Nigeria" },
  { file: "gallery-van-interior.jpg", alt: "Interior of a Kelex Transport Ltd mini-bus", caption: "Our Fleet: Comfortable Seating" },
  { file: "gallery-passengers.jpg", alt: "Passengers with luggage ready for a Kelex Transport Ltd trip", caption: "On The Road: Ready For Departure" },
  { file: "together-we-travel.jpg", alt: "Travelers walking together with luggage", caption: "Together We Travel" },
  { file: "getting-ready.jpg", alt: "Loading luggage into a car trunk", caption: "Getting Ready" },
  { file: "packed-and-ready.jpg", alt: "Packing a suitcase into a car trunk", caption: "Packed & Ready" },
  { file: "on-the-highway.jpg", alt: "Mini-bus driving on the highway", caption: "On The Highway" },
  { file: "happy-travelers.jpg", alt: "Children waving from a car window", caption: "Happy Travelers" },
  { file: "before-departure.jpg", alt: "Travelers talking beside a car trunk", caption: "Before Departure" },
  { file: "golden-hour.jpg", alt: "Inside a bus at sunset", caption: "Golden Hour" },
  { file: "heading-home.jpg", alt: "Passengers riding a bus at sunset", caption: "Heading Home" },
  { file: "terminal-day.jpg", alt: "Crowd with luggage at a bus terminal", caption: "Terminal Day" },
  { file: "easy-rides.jpg", alt: "Passenger riding a bus with a phone", caption: "Easy Rides" },
  { file: "boarding-time.jpg", alt: "Passengers boarding buses", caption: "Boarding Time" },
  { file: "ready-to-board.jpg", alt: "Crowd boarding buses at a terminal", caption: "Ready To Board" },
  { file: "onboard.jpg", alt: "Inside a bus with rows of seats", caption: "Onboard" },
  { file: "next-stop.jpg", alt: "Passengers queueing to board a bus", caption: "Next Stop" },
  { file: "open-road.jpg", alt: "Passengers riding with a view of the road", caption: "The Open Road" },
  { file: "coach-interior.jpg", alt: "Inside a coach bus with patterned seats", caption: "On Tour" },
  { file: "colorful-journey.jpg", alt: "Passengers riding a bus together", caption: "Together On The Road" },
  { file: "community-ride.jpg", alt: "Group of passengers riding a bus", caption: "Group Travel" },
  { file: "standing-room.jpg", alt: "Passengers riding a bus past palm trees", caption: "Full House" },
  { file: "express-terminal.jpg", alt: "Passengers at a bus terminal beside a coach", caption: "Express Service" },
  { file: "window-seat.jpg", alt: "Passengers seated on a coach bus", caption: "Window Seat" },
  { file: "boarding-family.jpg", alt: "Family boarding a bus with luggage", caption: "Boarding Together" },
];
