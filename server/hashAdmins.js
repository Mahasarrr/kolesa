import bcrypt from "bcrypt";

async function generateHashes() {
  const hash1 = await bcrypt.hash("12345", 10);
  const hash2 = await bcrypt.hash("admin2mahasar", 10);

  console.log("Хэш для Мочаловой:", hash1);
  console.log("Хэш для Сарухановой:", hash2);
}

generateHashes();
