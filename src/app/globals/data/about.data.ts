import markerImage from "@public/about/marcador.png";
import heroImg from "@public/about/about_hero_c.jpg";
import motivationImg from "@public/about/about_motivation.jpg";
import divisor from "@public/about/prueba.jpg";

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

  divisor: {
    image: divisor,
  },

  team: [
    {
      key: "miguel",
      thumbnail: "/about/team/miguel_espinosa.jpg",
    },
    {
      key: "oswaldo",
      thumbnail: "/about/team/oswaldo_ancona.jpg",
    },
    {
      key: "adibe",
      thumbnail: "/about/team/adibe_mena.jpg",
    }
  ],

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