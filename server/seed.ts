import { db } from "./db";
import { leaders, cards } from "../shared/schema";

async function seed() {
  console.log("Checking if database needs seeding...");
  // We'll force re-seed by checking and then clearing or just updating. 
  // For simplicity in this "quick edit", let's just clear and re-insert if we want to ensure exact matching of the new PDF.
  await db.delete(cards);
  await db.delete(leaders);

  console.log("Seeding leaders with new photos...");
  const insertedLeaders = await db.insert(leaders).values([
    { name: "Benito Mussolini", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Mussolini_mezzobusto.jpg/250px-Mussolini_mezzobusto.jpg" },
    { name: "Adolf Hitler", image: "https://upload.wikimedia.org/wikipedia/commons/e/e1/Hitler_portrait_crop.jpg" },
    { name: "Ióssif Stalin", image: "https://upload.wikimedia.org/wikipedia/commons/0/08/StalinCropped1943.jpg" },
    { name: "Francisco Franco", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Francisco_Franco_1975_%28cropped%29.jpg/250px-Francisco_Franco_1975_%28cropped%29.jpg" }
  ]).returning();

  const mussoliniId = insertedLeaders.find(l => l.name === "Benito Mussolini")!.id;
  const hitlerId = insertedLeaders.find(l => l.name === "Adolf Hitler")!.id;
  const stalinId = insertedLeaders.find(l => l.name === "Ióssif Stalin")!.id;
  const francoId = insertedLeaders.find(l => l.name === "Francisco Franco")!.id;

  console.log("Seeding cards based ONLY on PDF...");
  await db.insert(cards).values([
    // Nivell 1: Sobrenoms i Partits
    { leaderId: mussoliniId, type: "Sobrenom", content: "Il duce", level: 1 },
    { leaderId: hitlerId, type: "Sobrenom", content: "Führer", level: 1 },
    { leaderId: stalinId, type: "Sobrenom", content: "Stalin (Vojd naródov, el guia)", level: 1 },
    { leaderId: francoId, type: "Sobrenom", content: "Caudillo", level: 1 },
    { leaderId: mussoliniId, type: "Partit", content: "Partit Feixista Republicà", level: 1 },
    { leaderId: hitlerId, type: "Partit", content: "Partit Nacionalsocialista Alemany dels Treballadors", level: 1 },
    { leaderId: stalinId, type: "Partit", content: "Partit Comunista de la Unió Soviètica", level: 1 },
    { leaderId: francoId, type: "Partit", content: "Falange Española", level: 1 },

    // Nivell 2: Emblemes i Anys (Amb fotos)
    { leaderId: mussoliniId, type: "Emblema", content: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Flag_of_Italian_Fascism.svg/1280px-Flag_of_Italian_Fascism.svg.png", level: 2 },
    { leaderId: hitlerId, type: "Emblema", content: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Nazi_Swastika.svg/250px-Nazi_Swastika.svg.png", level: 2 },
    { leaderId: stalinId, type: "Emblema", content: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Flag_of_the_Soviet_Union.svg/250px-Flag_of_the_Soviet_Union.svg.png", level: 2 },
    { leaderId: francoId, type: "Emblema", content: "https://estandartesybanderas.com/wp-content/uploads/2024/08/BANDERA-AGUILA-SAN-JUAN.jpeg", level: 2 },
    { leaderId: mussoliniId, type: "Arribada al poder", content: "1922", level: 2 },
    { leaderId: hitlerId, type: "Arribada al poder", content: "1933", level: 2 },
    { leaderId: stalinId, type: "Arribada al poder", content: "1922-1929", level: 2 },
    { leaderId: francoId, type: "Arribada al poder", content: "1939", level: 2 },

    // Nivell 3: Forces i Mostra de força (Amb fotos)
    { leaderId: mussoliniId, type: "Forces", content: "Camises Negres|https://interferencia.cl/sites/default/files/styles/article/public/camisas-negras-de-mussolini.jpg?itok=TdJsxXBE", level: 3 },
    { leaderId: hitlerId, type: "Forces", content: "SS (Schutzstaffel)|https://encyclopedia.ushmm.org/images/large/87094319-91af-4575-b0bc-55165b4406de.jpg", level: 3 },
    { leaderId: stalinId, type: "Forces", content: "NKVD: policia secreta soviètica", level: 3 },
    { leaderId: francoId, type: "Forces", content: "Control de la policia nacional i forces armades", level: 3 },
    { leaderId: mussoliniId, type: "Mostra de força", content: "Marxa sobre Roma (1922)|https://www.esquerda.net/sites/default/files/imagens/10-2022/image_processing20221027-25360-1yoqg4m_0.jpeg", level: 3 },
    { leaderId: hitlerId, type: "Mostra de força", content: "Putsch de Munic", level: 3 },
    { leaderId: stalinId, type: "Mostra de força", content: "La Gran Purga (1936-1938)", level: 3 },
    { leaderId: francoId, type: "Mostra de força", content: "Cop d’estat 18 juliol 1936|https://static.abc.es/media/historia/2022/04/06/guernica-bombardeo-kiLB--1200x630@abc.jpg", level: 3 },

    // Nivell 4: Política i Lleis (Nivell extra)
    { leaderId: mussoliniId, type: "Política econòmica", content: "Proteccionisme i Autarquia", level: 4 },
    { leaderId: hitlerId, type: "Política econòmica", content: "Economia de Guerra", level: 4 },
    { leaderId: francoId, type: "Política econòmica", content: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjpyJ_28zXl53ELNHkdTy7aP8CNx3bCs4VVZ_5pdV7E3HT8IkPo5r0Z4RbCAN2a0vFCpJnEtxf0enwgRReWfl94YtzC5HaIrKPEmyWg3x-NmC4Ur1_luX1S-QADq6jo1WegFLCYdOJCcKcA/s640/Genocida+Franco.png", level: 4 },
    { leaderId: hitlerId, type: "Lleis racials", content: "Jueus, Gitanos, Comunistes", level: 4 },
    { leaderId: stalinId, type: "Lleis racials", content: "Polonesos, Txetxens, Kulaks", level: 4 },
    { leaderId: francoId, type: "Lleis racials", content: "Jueus, Gitanos, Maçons, Comunistes", level: 4 },
    
    // Nivell 5: Mort (Nivell extra)
    { leaderId: mussoliniId, type: "Mort", content: "1945, executat per partisans", level: 5 },
    { leaderId: hitlerId, type: "Mort", content: "1945, suïcidi al búnquer", level: 5 },
    { leaderId: stalinId, type: "Mort", content: "1953, mort natural per ictus", level: 5 },
    { leaderId: francoId, type: "Mort", content: "1975 Insuficiència cardíaca", level: 5 }
  ]);
  console.log("Database re-seeded successfully!");
}

seed().catch(console.error).finally(() => process.exit(0));
