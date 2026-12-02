/**
 * Built-in team presets: real club names in Latin spelling (user's explicit
 * product decision, on record) + country + club colors. No logos, no player
 * names in presets. The free-text field (homeName in the spec) remains for
 * the user's own team name, filtered and escaped like all user text.
 */
export const TEAMS = [
  { id: "alahly",     name: "Alahly",      country: "مصر",      colors: ["#E30613", "#f5f5f5"] },
  { id: "zamalek",    name: "Zamalek",     country: "مصر",      colors: ["#f5f5f5", "#E30613"] },
  { id: "ismaily",    name: "Ismaily",     country: "مصر",      colors: ["#F7D117", "#005CA9"] },
  { id: "pyramids",   name: "Pyramids",    country: "مصر",      colors: ["#0A1E3C", "#00AEEF"] },
  { id: "almasry",    name: "AlMasry",     country: "مصر",      colors: ["#009444", "#f5f5f5"] },
  { id: "alittihad",  name: "AlIttihad",   country: "مصر",      colors: ["#005BAC", "#f5f5f5"] },
  { id: "realmadrid", name: "Real Madrid", country: "إسبانيا",  colors: ["#FEBE10", "#00529F"] },
  { id: "barcelona",  name: "Barcelona",   country: "إسبانيا",  colors: ["#A50044", "#004D98"] },
  { id: "mancity",    name: "Man City",    country: "إنجلترا",  colors: ["#6CABDD", "#1C2C5B"] },
  { id: "liverpool",  name: "Liverpool",   country: "إنجلترا",  colors: ["#C8102E", "#f5f5f5"] },
  { id: "bayern",     name: "Bayern",      country: "ألمانيا",  colors: ["#DC052D", "#0066B2"] },
  { id: "psg",        name: "PSG",         country: "فرنسا",    colors: ["#004170", "#DA291C"] },
];

export function teamById(id) {
  return TEAMS.find((t) => t.id === id) || null;
}
