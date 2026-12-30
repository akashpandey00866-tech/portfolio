export const personalNotes: Record<string, string> = {
  experiences:
    "I built a school portal with React, Node.js and Express. Teachers manage records and students check their results.",
  services:
    "I build web interfaces, APIs and database-backed apps with React, Express and Cloud Firestore.",
  site_settings:
    "In this portfolio I'm exploring how planets and stars can help people find my projects and skills.",
  resumes:
    "Akash Pandey - Second-year B.Tech student at AKTU - Ghaziabad. My work includes a school results portal and this interactive portfolio.",
};
export const sections = {
  home: ["Home", "/"],
  profiles: ["About me", "/about"],
  socials: ["Social links", "/about"],
  technologies: ["Skills", "/skills"],
  experiences: ["Experience", "/experience"],
  services: ["Services", "/services"],
  site_settings: ["Ideas", "/ideas"],
  resumes: ["Resume", "/resume"],
  contact: ["Contact", "/contact"],
};
export type Section = keyof typeof sections;
export const keys = Object.keys(sections) as Section[];
export const single = (key: Section) => key === "home" || key === "contact";

export const identityDefaults = {
  brand:"Explore with me", role:"Full-stack web developer",
  location:"Ghaziabad, India", pitch:"I build websites for schools and students.",
  portrait:""
};
export type Identity = typeof identityDefaults;
