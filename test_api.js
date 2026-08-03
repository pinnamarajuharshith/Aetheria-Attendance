const url = "https://attendance.aetheriatechnologies.com/api/query";
const data = {
  action: "insert",
  table: "push_subscriptions",
  insertData: [{
    id: "test",
    user_id: "test",
    endpoint: "test",
    p256dh: "test",
    auth: "test"
  }]
};

fetch(url, {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify(data)
})
.then(r => r.text().then(t => console.log(r.status, t)))
.catch(e => console.error(e));
