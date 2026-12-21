import { Trace } from "@/components/Art";
import { Booking } from "@/components/Booking";
import { Games } from "@/components/Games";
import { Guide } from "@/components/Guide";
import { Hero } from "@/components/Hero";
import { Menu } from "@/components/Menu";
import { Pricing } from "@/components/Pricing";
import { Promos } from "@/components/Promos";
import { Visit } from "@/components/Visit";
import { Zones } from "@/components/Zones";

export default function Home() {
  return (
    <>
      <Hero />
      <Trace />
      <Zones />
      <Pricing />
      <Trace flip />
      <Games />
      <Menu />
      <Trace />
      <Promos />
      <Booking />
      <Trace flip />
      <Guide />
      <Visit />
    </>
  );
}
