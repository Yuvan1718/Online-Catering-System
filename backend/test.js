const bcrypt = require('bcryptjs');

async function run() {
    const password = await bcrypt.hash('admin12', 10);
    console.log(password);
}

run();