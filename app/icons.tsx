const PATHS = {
  home: "M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10 19v-5h4v5",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z",
  receive: "M12 4v11m-5-5 5 5 5-5M5 20h14",
  convert: "M5 8h13l-3.500-3.500M19 16H6l3.500 3.500",
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.500 20c1-3.800 3.800-5.500 7.500-5.500s6.500 1.700 7.500 5.500",
  settings: "M4 7h9m4 0h3M4 17h3m4 0h9M15 4.500v5M9 14.500v5",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-5 0-5-4-2.500-4S12 7 12 7Zm0 0c5 0 5-4 2.500-4S12 7 12 7Z",
  request: "M6 3h12v18l-3-2-3 2-3-2-3 2V3ZM9 8h6M9 12h6",
  phone: "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  out: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
  shop: "M4 10h16l-1.500-6h-13L4 10Zm1 0v10h14V10M10 20v-6h4v6",
  bank: "M3 9 12 4l9 5H3Zm3 2v6m4-6v6m4-6v6m4-6v6M3 20h18",
  friend: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM3 20c.800-3.500 3-5 6-5s5.200 1.500 6 5M16 11a3 3 0 1 0-1-5.800M17 15c2.300.300 3.600 2 4 5",
};
export type IconName = keyof typeof PATHS;
export default function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return <svg className="ico" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>;
}
