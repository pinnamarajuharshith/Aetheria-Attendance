const fs = require('fs');
const lines = fs.readFileSync('server.js', 'utf8').split('\n');
const startIdx = lines.findIndex(l => l.includes('cron.schedule(\'50 23 28-31 * *\', async () => {'));
const secondCronIdx = lines.findIndex((l, idx) => idx > startIdx && l.includes('cron.schedule(\'50 23 28-31 * *\', async () => {'));

if (secondCronIdx !== -1) {
  // Delete lines between the first cron and the second cron (inclusive of the first cron)
  lines.splice(startIdx, secondCronIdx - startIdx);
  fs.writeFileSync('server.js', lines.join('\n'));
  console.log('Fixed duplication in server.js');
} else {
  console.log('Second cron not found!');
}
