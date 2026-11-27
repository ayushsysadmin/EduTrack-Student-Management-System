# EduTrack – Student Management System

A clean, responsive web app to manage **students, courses, attendance and fee payments** from a single dashboard. Built with plain HTML, CSS and JavaScript – no framework, no backend, no installation needed.

---

## Features

### Student Management
- Add, edit and delete student records (name, roll number, department, email, phone)
- Duplicate roll number protection within a course
- Quick search by name or roll number

### Course Management
- Create and delete courses
- Switch between courses with one click
- Live dashboard counters: total courses, total students, selected course

### Attendance
- Mark each student Present or Absent
- Live summary of present/absent count
- Export attendance as CSV

### Fee Management
- Set total fee per student and record multiple payments
- Payment mode: Cash, UPI, Card, Bank Transfer, Cheque
- Receipt number, payment date and notes for every payment
- Automatic calculation of total paid, due amount and status (**Paid / Partial / Unpaid**)
- Full payment history with edit and delete
- Warning when paid amount exceeds total fee
- Export course-wise fee report as CSV

### Other
- Customizable institute name, tagline and logo (saved automatically)
- Export basic and full student details as CSV
- Modern glassmorphism UI, fully responsive (desktop, tablet, mobile)
- Data is saved in the browser using `localStorage`

---

## Tech Stack

| Technology | Usage |
|-----------|-------|
| HTML5 | Structure |
| CSS3 | Styling, layout, responsive design |
| JavaScript (ES6) | Logic, DOM handling, CSV export |
| localStorage | Data persistence |
| Google Fonts (Poppins) | Typography |

---

## Project Structure

```
edutrack-student-management-system/
├── index.html    # Page structure
├── style.css     # All styling
├── script.js     # Application logic
└── README.md     # Project documentation
```

---

## How to Run

1. Download or clone this repository
2. Open `index.html` in any modern browser

That's it – no server or setup required.

```bash
git clone <your-repository-url>
cd edutrack-student-management-system
```

---

## How to Use

1. **Click the logo box** to upload your institute logo and edit the name/tagline directly in the header
2. Go to **Course Management** and add a course
3. On the **Home** tab, fill the form to add students to a course
4. Open **Attendance** to mark present/absent
5. Open **Fee Management** to record payments and track dues
6. Use the **Export** buttons to download CSV reports

---

## Limitations

- Data is stored only in the current browser (`localStorage`); clearing browser data deletes it
- Attendance is not stored; export it as CSV after marking
- No login or multi-user support
- Intended as a learning / mini project, not a production system

## Future Improvements

- Backend and database integration
- Admin login
- Attendance by date with monthly reports
- Printable fee receipts (PDF)
- Dark mode

---

## Report a Bug

Found a problem or have a suggestion? Please open an issue in the **Issues** tab of this repository and include:

- What you were doing (steps to reproduce)
- What you expected to happen
- What actually happened
- Your browser name (Chrome, Edge, Firefox, etc.)

---

## Author

Made as a Web Technologies mini project.

## License

This project is open source and available under the [MIT License](LICENSE).
