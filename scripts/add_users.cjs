const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dbPath = path.join(__dirname, '../database/profiles.json');
const profiles = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

const newUsers = [
  'Kishore',
  'Sarin',
  'Rama',
  'Veerababu',
  'Prasad'
];

newUsers.forEach(name => {
  const email = `${name.toLowerCase()}@aetheriatechnologies.com`;
  const exists = profiles.find(p => p.email === email);
  if (!exists) {
    profiles.push({
      id: crypto.randomUUID(),
      email: email,
      name: name,
      role: 'Employee',
      company: 'Aetheria Technologies',
      avatar: null,
      approval_status: 'Approved',
      phone: null,
      salary: 60000,
      team: null,
      emergency_access_expires_at: null,
      is_2fa_verified: false,
      face_descriptor: null,
      office: "HQ",
      shift_id: null,
      created_at: new Date().toISOString(),
      office_location: null,
      first_name: name,
      last_name: "",
      department: "Engineering",
      phone_number: null,
      avatar_url: null,
      manager: null,
      designation: "Software Engineer",
      employee_id_no: `EMP-${Math.floor(Math.random() * 10000)}`,
      branch: "Main Branch",
      gender: null,
      dob: null,
      blood_group: null,
      religion: null,
      father_name: null,
      mother_name: null,
      guardian_name: null,
      spouse_name: null,
      nominee_name: null,
      permanent_address: null,
      aadhaar_no: null,
      salary_held: false,
      salary_held_reason: null,
      bank_account_no: null,
      ifsc_code: null,
      pan_card_no: null,
      education_qualification: null,
      driving_license: null,
      hire_type: "Full-Time",
      work_experience: null,
      joining_date: new Date().toISOString(),
      contact_address: null
    });
    console.log(`Added user: ${email}`);
  } else {
    console.log(`User already exists: ${email}`);
  }
});

fs.writeFileSync(dbPath, JSON.stringify(profiles, null, 2), 'utf8');
console.log('Done!');
