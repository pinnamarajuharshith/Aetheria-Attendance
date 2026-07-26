const fs = require('fs');

let data = fs.readFileSync('temp_transcript.txt', 'utf16le');
if (data.charCodeAt(0) === 0xFEFF) {
  data = data.slice(1);
}
try {
  const json = JSON.parse(data);
  const content = json.content;
  fs.writeFileSync('schema_dump.csv', content);
  console.log("Extracted schema_dump.csv");
} catch (err) {
  console.error("Failed to parse", err);
}
