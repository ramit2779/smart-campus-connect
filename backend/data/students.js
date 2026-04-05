const students = [];
let id = 1;
const FIRST = ['Aarav', 'Aditya', 'Karan', 'Rahul', 'Vikram', 'Priya', 'Neha', 'Divya'];
const LAST = ['Sharma', 'Singh', 'Kumar', 'Patel', 'Reddy', 'Nair', 'Iyer'];
const YEARS = [22, 23, 24, 25];

for (const year of YEARS) {
  for (let n = 1; n <= 125; n++) {
    const fourDigit = String(n).padStart(4, '0');
    const regNo = `RA${year}1100301${fourDigit}`;
    students.push({
      id: id++,
      regNo,
      name: `${FIRST[(id + year) % FIRST.length]} ${LAST[(id + n) % LAST.length]}`,
      year,
      department: 'CTECH',
      email: `${regNo.toLowerCase()}@srmist.edu.in`,
      cgpa: Math.round((6 + Math.random() * 3.8) * 10) / 10,
      attendance: 65 + Math.floor(Math.random() * 34)
    });
  }
}

export default students;
