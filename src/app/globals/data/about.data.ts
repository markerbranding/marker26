import markerImage from "@public/about/marcador.png";
import heroImg from "@public/about/about_hero_b.jpg";
import motivationImg from "@public/about/about_motivation.jpg";

export type ColdNumberBase = {
  key: string;
  prefix?: string;
  suffix?: string;
  number: number;
};

export const aboutData = {
  marker: {
    image: markerImage,
  },

  heroImg: {
    image: heroImg,
  },

  motivation: {
    image: motivationImg,
  },

  coldNumbers: [
    {
      key: "years",
      prefix: "+",
      number: 15,
    },
    {
      key: "projects",
      prefix: "+",
      number: 250,
    },
    {
      key: "clients",
      prefix: "+",
      number: 80,
    },
  ] satisfies ColdNumberBase[],
} as const;