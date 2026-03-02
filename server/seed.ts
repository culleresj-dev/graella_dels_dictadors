import { db } from "./db";
import { leaders, cards } from "../shared/schema";

async function seed() {
  console.log("Checking if database needs seeding...");
  const existingLeaders = await db.select().from(leaders);
  if (existingLeaders.length === 0) {
    console.log("Seeding leaders...");
    const insertedLeaders = await db.insert(leaders).values([
      { name: "Benito Mussolini", image: "https://upload.wikimedia.org/wikipedia/commons/9/90/Benito_Mussolini_in_1923_%28cropped%29.jpg" },
      { name: "Adolf Hitler", image: "https://upload.wikimedia.org/wikipedia/commons/e/e1/Hitler_portrait_crop.jpg" },
      { name: "Ióssif Stalin", image: "https://upload.wikimedia.org/wikipedia/commons/1/16/Stalin_1902.jpg" },
      { name: "Francisco Franco", image: "https://upload.wikimedia.org/wikipedia/commons/b/b2/Francisco_Franco_in_1930.jpg" }
    ]).returning();

    const mussoliniId = insertedLeaders.find(l => l.name === "Benito Mussolini")!.id;
    const hitlerId = insertedLeaders.find(l => l.name === "Adolf Hitler")!.id;
    const stalinId = insertedLeaders.find(l => l.name === "Ióssif Stalin")!.id;
    const francoId = insertedLeaders.find(l => l.name === "Francisco Franco")!.id;

    console.log("Seeding cards...");
    await db.insert(cards).values([
      // Level 1: Basics
      { leaderId: mussoliniId, type: "emblem", content: "Fasci italians", level: 1 },
      { leaderId: hitlerId, type: "emblem", content: "Esvàstica", level: 1 },
      { leaderId: stalinId, type: "emblem", content: "Falç i martell", level: 1 },
      { leaderId: francoId, type: "emblem", content: "Àguila de Sant Joan", level: 1 },
      { leaderId: mussoliniId, type: "date", content: "1922 (Marxa sobre Roma)", level: 1 },
      { leaderId: hitlerId, type: "date", content: "1933 (Canceller d'Alemanya)", level: 1 },
      { leaderId: stalinId, type: "date", content: "1924 (Mort de Lenin)", level: 1 },
      { leaderId: francoId, type: "date", content: "1939 (Fi de la Guerra Civil)", level: 1 },

      // Level 2: Intermedi
      { leaderId: mussoliniId, type: "forces", content: "Camises Negres", level: 2 },
      { leaderId: hitlerId, type: "forces", content: "SA i SS", level: 2 },
      { leaderId: stalinId, type: "forces", content: "NKVD", level: 2 },
      { leaderId: francoId, type: "forces", content: "Falange", level: 2 },
      { leaderId: mussoliniId, type: "event", content: "Pacte de Letran", level: 2 },
      { leaderId: hitlerId, type: "event", content: "Nit dels vidres trencats", level: 2 },
      { leaderId: stalinId, type: "event", content: "Grans Purgues", level: 2 },
      { leaderId: francoId, type: "event", content: "Bombardeig de Guernica", level: 2 },

      // Level 3: Avançat
      { leaderId: hitlerId, type: "laws", content: "Lleis de Nuremberg", level: 3 },
      { leaderId: stalinId, type: "economy", content: "Plans Quinquennals", level: 3 },
      { leaderId: mussoliniId, type: "economy", content: "Autarquia i Corporativisme", level: 3 },
      { leaderId: stalinId, type: "laws", content: "Gulags", level: 3 },
      { leaderId: francoId, type: "laws", content: "Llei de Responsabilitats Polítiques", level: 3 },
      { leaderId: hitlerId, type: "economy", content: "Rearmament i Autarquia", level: 3 },
      { leaderId: francoId, type: "economy", content: "Autarquia a Espanya", level: 3 },
      { leaderId: mussoliniId, type: "laws", content: "Lleis racials italianes (1938)", level: 3 }
    ]);
    console.log("Database seeded successfully!");
  } else {
    console.log("Database already seeded.");
  }
}

seed().catch(console.error).finally(() => process.exit(0));
