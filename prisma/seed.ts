import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const db = new PrismaClient({ adapter });

const categories = [
  { name: "General", slug: "general", description: "General discussion" },
  { name: "Announcements", slug: "announcements", description: "Official news and updates" },
  { name: "Politics", slug: "politics", description: "Political discussion" },
  { name: "Culture", slug: "culture", description: "Language, history, media" },
  { name: "Off-topic", slug: "off-topic", description: "Everything else" },
];

async function main() {
  for (const c of categories) {
    await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description },
      create: c,
    });
    console.log(`seeded: ${c.name}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });