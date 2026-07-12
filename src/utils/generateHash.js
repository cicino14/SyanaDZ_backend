const bcrypt = require('bcryptjs')

async function main() {
  const hash = await bcrypt.hash('admin123', 12)
  console.log('Hash:', hash)
}

main()