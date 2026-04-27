const bcrypt = require('bcryptjs');

async function generate() {
  const password = "admin123"; // 👉 you can change this
  const hash = await bcrypt.hash(password, 10);

  console.log("Plain Password:", password);
  console.log("Hashed Password:", hash);
}

generate();