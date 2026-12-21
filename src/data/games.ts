/** Daftar judul contoh. Untuk judul tertentu sebaiknya tanyakan ke admin. */
export type Game = { title: string; tag: "fps" | "moba" | "sport" | "open" | "fight" | "coop" | "casual" | "rpg" };

export const pcGames: Game[] = [
  { title: "Valorant", tag: "fps" },
  { title: "Point Blank", tag: "fps" },
  { title: "PUBG: Battlegrounds", tag: "fps" },
  { title: "Delta Force", tag: "fps" },
  { title: "Apex Legends", tag: "fps" },
  { title: "Fortnite", tag: "fps" },
  { title: "Dota 2", tag: "moba" },
  { title: "League of Legends", tag: "moba" },
  { title: "Genshin Impact", tag: "rpg" },
  { title: "Honkai: Star Rail", tag: "rpg" },
  { title: "Minecraft", tag: "casual" },
  { title: "Grand Theft Auto V", tag: "open" },
];

export const ps5Games: Game[] = [
  { title: "Grand Theft Auto VI", tag: "open" },
  { title: "EA Sports FC 27", tag: "sport" },
  { title: "EA Sports FC 26", tag: "sport" },
  { title: "eFootball", tag: "sport" },
  { title: "NBA 2K27", tag: "sport" },
  { title: "EA Sports UFC 5", tag: "fight" },
  { title: "Tekken 8", tag: "fight" },
  { title: "Mortal Kombat 11", tag: "fight" },
  { title: "Marvel's Spider-Man 2", tag: "open" },
  { title: "Grand Theft Auto V", tag: "open" },
  { title: "Split Fiction", tag: "coop" },
  { title: "It Takes Two", tag: "coop" },
  { title: "A Way Out", tag: "coop" },
  { title: "Overcooked! 2", tag: "coop" },
  { title: "Unravel Two", tag: "coop" },
  { title: "Unravel", tag: "casual" },
  { title: "LEGO DC Super-Villains", tag: "casual" },
  { title: "Astro's Playroom", tag: "casual" },
  { title: "Roblox", tag: "casual" },
  { title: "Rec Room", tag: "casual" },
];

export const tagNames: Record<Game["tag"], { id: string; en: string }> = {
  fps: { id: "Shooter", en: "Shooter" },
  moba: { id: "MOBA", en: "MOBA" },
  sport: { id: "Olahraga", en: "Sports" },
  open: { id: "Open world", en: "Open world" },
  fight: { id: "Fighting", en: "Fighting" },
  coop: { id: "Co-op", en: "Co-op" },
  casual: { id: "Santai", en: "Casual" },
  rpg: { id: "RPG", en: "RPG" },
};
