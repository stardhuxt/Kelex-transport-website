export type IconName =
  | "bus"
  | "border"
  | "driver"
  | "clock"
  | "calendar"
  | "shield"
  | "route"
  | "luggage"
  | "price"
  | "phone";

/** Simple line icons (24 x 24), used on the coloured "why choose us" boxes where no photo is set */
export const ICONS: Record<IconName, string> = {
  bus: "M4 16V7a2 2 0 012-2h12a2 2 0 012 2v9M4 16a2 2 0 002 2h12a2 2 0 002-2M4 16h16M7 11h10M7 7v4M17 7v4M6.5 18.5a1.5 1.5 0 103 0M14.5 18.5a1.5 1.5 0 103 0",
  border: "M4 4v16M20 4v16M4 4l16 0M4 10l6-3 6 3 4-2M4 16l6-3 6 3 4-2",
  driver: "M12 11a4 4 0 100-8 4 4 0 000 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3.5 2",
  calendar: "M4 9h16M7 3v4M17 3v4M5 5h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM9 12l2 2 4-4",
  route: "M5 19c3 0 3-5 6-5s3 5 6 5M5 5a2 2 0 100 4 2 2 0 000-4zM19 15a2 2 0 100 4 2 2 0 000-4zM7 7v5a3 3 0 003 3h1",
  luggage: "M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M5 7h14v13a1 1 0 01-1 1H6a1 1 0 01-1-1V7zM10 11v5M14 11v5",
  price: "M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z",
};

/** Choices shown to staff when they set up a "why choose Kelex" item */
export const ICON_OPTIONS: Array<{ value: IconName; label: string }> = [
  { value: "bus", label: "Mini bus" },
  { value: "border", label: "Border crossing" },
  { value: "driver", label: "Driver" },
  { value: "clock", label: "Clock" },
  { value: "calendar", label: "Calendar" },
  { value: "shield", label: "Shield / safety" },
  { value: "route", label: "Route" },
  { value: "luggage", label: "Luggage" },
  { value: "price", label: "Price" },
  { value: "phone", label: "Phone" },
];
