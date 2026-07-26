Write-Host "=========================================="
Write-Host "  Aetheria Code Obfuscator (Docker Prep)  "
Write-Host "=========================================="

Write-Host "`n[1/3] Installing javascript-obfuscator globally (if missing)..."
npm install -g javascript-obfuscator

Write-Host "`n[2/3] Obfuscating server.js..."
# We use node target and high string obfuscation for maximum security
javascript-obfuscator server.js --output server_obfuscated.js --target node --string-array true --string-array-encoding 'base64'

Write-Host "`n[3/3] Obfuscating db_migration.js..."
javascript-obfuscator db_migration.js --output db_migration_obfuscated.js --target node --string-array true --string-array-encoding 'base64'

Write-Host "`n=========================================="
Write-Host " SUCCESS! Source code protected."
Write-Host " You can now safely run your docker build command."
Write-Host "=========================================="
