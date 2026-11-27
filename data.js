/* ===========================================================
   ID Link Prototype - sample data
   Edit this file to add or change the demo cases.
   =========================================================== */

// Registered cases (10 missing persons + 9 unidentified persons)
const SEED = [
  { id: 'MP-001', type: 'missing', name: 'Fahad Al-Otaibi', gender: 'Male', age: 30, height: 175, clothing: 'White thobe', marks: 'Scar', region: 'Riyadh', date: '2026-09-01', status: 'Open', facility: '', photo: true },
  { id: 'MP-002', type: 'missing', name: 'Saad Al-Harbi', gender: 'Male', age: 41, height: 170, clothing: 'Jeans and T-shirt', marks: 'None', region: 'Riyadh', date: '2026-09-12', status: 'Open', facility: '', photo: true },
  { id: 'MP-003', type: 'missing', name: 'Noura Al-Qahtani', gender: 'Female', age: 22, height: 160, clothing: 'Black abaya', marks: 'Glasses', region: 'Riyadh', date: '2026-10-03', status: 'Under review', facility: '', photo: true },
  { id: 'MP-004', type: 'missing', name: 'Khalid Al-Zahrani', gender: 'Male', age: 55, height: 168, clothing: 'White thobe', marks: 'Birthmark', region: 'Makkah', date: '2026-10-18', status: 'Open', facility: '', photo: true },
  { id: 'MP-005', type: 'missing', name: 'Yousef Al-Dossary', gender: 'Male', age: 36, height: 172, clothing: 'Grey thobe', marks: 'Tattoo', region: 'Eastern', date: '2026-10-27', status: 'Open', facility: '', photo: true },
  { id: 'MP-006', type: 'missing', name: 'Huda Al-Ghamdi', gender: 'Female', age: 29, height: 158, clothing: 'Black abaya', marks: 'Glasses', region: 'Makkah', date: '2026-11-02', status: 'Under review', facility: '', photo: true },
  { id: 'MP-007', type: 'missing', name: 'Abdullah Al-Shehri', gender: 'Male', age: 19, height: 176, clothing: 'Jeans and T-shirt', marks: 'None', region: 'Riyadh', date: '2026-08-14', status: 'Closed', facility: '', photo: true },
  { id: 'MP-008', type: 'missing', name: 'Reem Al-Mutairi', gender: 'Female', age: 34, height: 162, clothing: 'Black abaya', marks: 'Birthmark', region: 'Eastern', date: '2026-08-22', status: 'Closed', facility: '', photo: true },
  { id: 'MP-009', type: 'missing', name: 'Sultan Al-Anazi', gender: 'Male', age: 52, height: 170, clothing: 'White thobe', marks: 'Scar', region: 'Makkah', date: '2026-10-10', status: 'Matched', facility: '', photo: true },
  { id: 'MP-010', type: 'missing', name: 'Lama Al-Subaie', gender: 'Female', age: 27, height: 161, clothing: 'Black abaya', marks: 'Glasses', region: 'Eastern', date: '2026-10-29', status: 'Matched', facility: '', photo: true },
  { id: 'UP-001', type: 'unidentified', name: 'Unknown', gender: 'Male', age: 32, height: 174, clothing: 'White thobe', marks: 'Scar', region: 'Riyadh', date: '2026-09-10', status: 'Under review', facility: 'King Fahad Medical City', photo: true },
  { id: 'UP-002', type: 'unidentified', name: 'Unknown', gender: 'Male', age: 60, height: 165, clothing: 'Hospital gown', marks: 'None', region: 'Eastern', date: '2026-10-25', status: 'Open', facility: 'Dammam Medical Complex', photo: true },
  { id: 'UP-003', type: 'unidentified', name: 'Unknown', gender: 'Male', age: 27, height: 178, clothing: 'Jeans and T-shirt', marks: 'None', region: 'Madinah', date: '2026-09-20', status: 'Open', facility: 'Madinah General Hospital', photo: true },
  { id: 'UP-004', type: 'unidentified', name: 'Unknown', gender: 'Male', age: 38, height: 171, clothing: 'Grey thobe', marks: 'Tattoo', region: 'Riyadh', date: '2026-11-05', status: 'Open', facility: 'Riyadh Central Hospital', photo: true },
  { id: 'UP-005', type: 'unidentified', name: 'Unknown', gender: 'Female', age: 30, height: 159, clothing: 'Black abaya', marks: 'None', region: 'Makkah', date: '2026-11-08', status: 'Open', facility: 'Makkah General Hospital', photo: true },
  { id: 'UP-006', type: 'unidentified', name: 'Unknown', gender: 'Male', age: 20, height: 175, clothing: 'Jeans and T-shirt', marks: 'None', region: 'Riyadh', date: '2026-08-17', status: 'Closed', facility: 'King Abdulaziz Hospital', photo: true },
  { id: 'UP-007', type: 'unidentified', name: 'Unknown', gender: 'Female', age: 25, height: 157, clothing: 'Other', marks: 'None', region: 'Riyadh', date: '2026-09-04', status: 'Closed', facility: 'King Fahad Medical City', photo: true },
  { id: 'UP-008', type: 'unidentified', name: 'Unknown', gender: 'Male', age: 50, height: 171, clothing: 'White thobe', marks: 'Scar', region: 'Makkah', date: '2026-10-12', status: 'Matched', facility: 'Makkah General Hospital', photo: true },
  { id: 'UP-009', type: 'unidentified', name: 'Unknown', gender: 'Female', age: 28, height: 160, clothing: 'Black abaya', marks: 'Glasses', region: 'Eastern', date: '2026-11-01', status: 'Matched', facility: 'Dammam Medical Complex', photo: true }
];

// Simulated AI matching results: missing-person ID -> candidate unidentified persons
// A score of 60% or more counts as a "potential match" and creates a notification.
// decision: 'Confirmed' marks a match the police officer has already confirmed.
const MATCHES = {
  'MP-001': [{ up: 'UP-001', score: 92, factors: ['Face', 'Age', 'Gender', 'Clothing'] }, { up: 'UP-003', score: 58, factors: ['Gender', 'Age'] }],
  'MP-002': [{ up: 'UP-001', score: 61, factors: ['Gender', 'Height'] }],
  'MP-004': [{ up: 'UP-002', score: 47, factors: ['Gender'] }],
  'MP-005': [{ up: 'UP-004', score: 52, factors: ['Gender', 'Clothing'] }],
  'MP-006': [{ up: 'UP-005', score: 44, factors: ['Gender'] }],
  'MP-007': [{ up: 'UP-006', score: 90, factors: ['Face', 'Age', 'Height', 'Clothing'], decision: 'Confirmed' }],
  'MP-009': [{ up: 'UP-008', score: 87, factors: ['Face', 'Age', 'Height', 'Distinctive marks'], decision: 'Confirmed' }],
  'MP-010': [{ up: 'UP-009', score: 81, factors: ['Face', 'Gender', 'Clothing', 'Distinctive marks'], decision: 'Confirmed' }]
};

// Region marker positions on the map (percent of map width / height)
const POS = { Riyadh: [53, 51], Makkah: [29, 66], Madinah: [27.5, 47], Eastern: [67, 40] };

const REGIONS = ['Riyadh', 'Makkah', 'Madinah', 'Eastern'];
const STATUSES = ['Open', 'Under review', 'Matched', 'Closed'];
const CLOTHING = ['White thobe', 'Grey thobe', 'Black abaya', 'Jeans and T-shirt', 'Hospital gown', 'Other'];
const MARKS = ['None', 'Scar', 'Tattoo', 'Birthmark', 'Glasses'];
const FACILITIES = ['King Fahad Medical City', 'King Abdulaziz Hospital', 'Riyadh Central Hospital', 'Makkah General Hospital', 'Madinah General Hospital', 'Dammam Medical Complex'];
