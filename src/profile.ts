export const profile = {
  name: "Meenu Kumari",
  email: "meenukumariwork@gmail.com",
  role: "Creative Developer",
  intro:
    "I build websites and games for people who can’t resist pressing every button.",
};

export const roles = [
  { role: profile.role, intro: profile.intro },
  {
    role: "Game Developer",
    intro:
      "I turn city landmarks and recycling bins into games you can play in a browser.",
  },
  {
    role: "Frontend Developer",
    intro: "I build websites that feel at home on a phone or a big screen.",
  },
  {
    role: "Bug Hunter",
    intro: "I click a button 50 times so you only have to click it once.",
  },
];

export const projectTags = ["Websites", "Games", "AI"] as const;
export type ProjectTag = (typeof projectTags)[number];

export interface Project {
  name: string;
  tags: ProjectTag[];
  description: string;
  url: string;
  image: string;
  backdrop: string;
}

export const projects: Project[] = [
  {
    name: "Know Your City",
    tags: ["Games"],
    description: "A game of local stories, culture, and landmarks.",
    url: "https://know-your-city-sigma.vercel.app/",
    image: "/work/city.png",
    backdrop: "#c4b2ff",
  },
  {
    name: "Deccan Waters",
    tags: ["Websites"],
    description: "A digital exhibition on water and life in the Deccan.",
    url: "https://deccanwaters.livingwatersmuseum.org/",
    image: "/work/deccan.png",
    backdrop: "#ffac77",
  },
  {
    name: "Sagarmatha Explorers",
    tags: ["Websites"],
    description: "A home for guided treks and mountain expeditions.",
    url: "https://sagarmathaexplorers.com/",
    image: "/work/sagar.png",
    backdrop: "#95cce6",
  },
  {
    name: "Studio Vitamin-D",
    tags: ["Websites", "AI"],
    description: "I built the chatbot for the studio’s website.",
    url: "https://www.vitamin-d.in/",
    image: "/work/vitamin.png",
    backdrop: "#ffda65",
  },
  {
    name: "JAM with Nitin",
    tags: ["Websites"],
    description: "Poker mentorship, strategy lessons, and quizzes.",
    url: "https://www.jamwithnitin.com/",
    image: "/work/jam.png",
    backdrop: "#91d5b1",
  },
  {
    name: "Bin It Right",
    tags: ["Games"],
    description: "A waste sorting game built around real-world bins.",
    url: "https://www.binitright.com/",
    image: "/work/bin.png",
    backdrop: "#aabdfa",
  },
];
