/* ===== HEADER STORAGE ===== */
const logoImg = document.getElementById("logoImg");
const logoPlaceholder = document.getElementById("logoPlaceholder");
const logoInput = document.getElementById("logoInput");
const instName = document.getElementById("instName");
const instDesc = document.getElementById("instDesc");

logoInput.onchange = () => {
  const file = logoInput.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    logoImg.src = r.result;
    logoImg.style.display = "block";
    logoPlaceholder.style.display = "none";
    localStorage.logo = r.result;
  };
  r.readAsDataURL(file);
};

instName.oninput = () => localStorage.instName = instName.innerText;
instDesc.oninput = () => localStorage.instDesc = instDesc.innerText;

if (localStorage.logo) {
  logoImg.src = localStorage.logo;
  logoImg.style.display = "block";
  logoPlaceholder.style.display = "none";
}
instName.innerText = localStorage.instName || "Institute Name";
instDesc.innerText = localStorage.instDesc || "Institute description or tagline";

/* ===== DATA ===== */
let courses = JSON.parse(localStorage.getItem("courses")) || {};
let feesData = JSON.parse(localStorage.getItem("feesData")) || {};
let currentCourse = "";
let attendance = {};

const nameInput = document.getElementById("name");
const rollInput = document.getElementById("roll");
const deptInput = document.getElementById("dept");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const courseSelect = document.getElementById("courseSelect");
const editIndexInput = document.getElementById("editIndex");
const msg = document.getElementById("msg");

/* ===== UTIL ===== */
function formatMoney(value){
  return "₹" + Number(value || 0).toLocaleString("en-IN");
}

function getToday(){
  return new Date().toISOString().split("T")[0];
}

function show(id) {
  document.querySelectorAll("section").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function showMsg(text) {
  msg.innerText = text;
  msg.style.display = "block";
  setTimeout(() => msg.style.display = "none", 2200);
}

function clearEdit() {
  editIndexInput.value = "";
}

function saveAllData() {
  localStorage.setItem("courses", JSON.stringify(courses));
  localStorage.setItem("feesData", JSON.stringify(feesData));
  loadCourseOptions();
  loadCourseButtons();
  loadFeeCourseOptions();
  updateStats();
}

/* ===== STATS ===== */
function updateStats() {
  const totalCourses = Object.keys(courses).length;
  const totalStudents = Object.values(courses).reduce((sum, arr) => sum + arr.length, 0);

  document.getElementById("totalCourses").innerText = totalCourses;
  document.getElementById("totalStudents").innerText = totalStudents;
  document.getElementById("selectedCourse").innerText = currentCourse || "None";
  document.getElementById("activeCourseCard").innerText = currentCourse || "Not Selected";
  document.getElementById("countCard").innerText = currentCourse && courses[currentCourse] ? courses[currentCourse].length : 0;
}

/* ===== COURSE ===== */
function addCourse() {
  const courseName = document.getElementById("newCourse").value.trim();
  if (!courseName) return alert("Please enter a course name");
  if (courses[courseName]) return alert("Course already exists");

  courses[courseName] = [];
  feesData[courseName] = {};
  document.getElementById("newCourse").value = "";
  saveAllData();
  showMsg("Course added successfully");
}

function deleteCourse() {
  if (!currentCourse) return alert("Please select a course first");
  if (!confirm("Delete this course and all students with fee records?")) return;

  delete courses[currentCourse];
  delete feesData[currentCourse];
  currentCourse = "";
  document.getElementById("courseTable").innerHTML = "";
  document.getElementById("courseTitle").innerText = "Course Management";
  saveAllData();
  showMsg("Course deleted");
}

function loadCourseOptions() {
  courseSelect.innerHTML = "<option value=''>Select Course</option>";
  Object.keys(courses).forEach(c => {
    courseSelect.innerHTML += `<option value="${c}">${c}</option>`;
  });
}

function loadCourseButtons() {
  const courseButtons = document.getElementById("courseButtons");
  courseButtons.innerHTML = "";

  Object.keys(courses).forEach(c => {
    const b = document.createElement("button");
    b.innerText = c;
    b.className = "course-btn" + (c === currentCourse ? " active" : "");
    b.onclick = () => loadCourse(c);
    courseButtons.appendChild(b);
  });
}

function saveStudent(e) {
  e.preventDefault();
  const c = courseSelect.value;
  if (!c) return alert("Please select a course");

  if (courses[c].some((s, i) => s.roll === rollInput.value && editIndexInput.value != i)) {
    return alert("Duplicate roll number not allowed");
  }

  const student = {
    name: nameInput.value.trim(),
    roll: rollInput.value.trim(),
    dept: deptInput.value.trim(),
    email: emailInput.value.trim(),
    phone: phoneInput.value.trim()
  };

  if (editIndexInput.value === "") {
    courses[c].push(student);
  } else {
    const oldRoll = courses[c][editIndexInput.value].roll;
    courses[c][editIndexInput.value] = student;

    if (feesData[c] && feesData[c][oldRoll] && oldRoll !== student.roll) {
      feesData[c][student.roll] = feesData[c][oldRoll];
      feesData[c][student.roll].studentName = student.name;
      feesData[c][student.roll].roll = student.roll;
      delete feesData[c][oldRoll];
    }
  }

  e.target.reset();
  editIndexInput.value = "";
  currentCourse = c;
  saveAllData();
  showMsg("Student saved successfully");
}

function loadCourse(c) {
  currentCourse = c;
  show("course");
  document.getElementById("courseTitle").innerText = "Viewing Course: " + c;
  document.getElementById("activeCourseCard").innerText = c;
  document.getElementById("courseTable").innerHTML = "";

  courses[c].forEach((s, i) => {
    document.getElementById("courseTable").innerHTML += `
      <tr>
        <td>${s.name}</td>
        <td>${s.roll}</td>
        <td>${s.email}</td>
        <td>${s.dept}</td>
        <td>${s.phone}</td>
        <td>
          <button class="btn edit" onclick="editStudent(${i})">Edit</button>
          <button class="btn del" onclick="delStudent(${i})">Delete</button>
        </td>
      </tr>
    `;
  });

  document.getElementById("countCard").innerText = courses[c].length;
  loadCourseButtons();
  updateStats();
}

function editStudent(i) {
  const s = courses[currentCourse][i];
  nameInput.value = s.name;
  rollInput.value = s.roll;
  deptInput.value = s.dept;
  emailInput.value = s.email;
  phoneInput.value = s.phone;
  courseSelect.value = currentCourse;
  editIndexInput.value = i;
  show("home");
}

function delStudent(i) {
  if (!confirm("Delete this student and related fee records?")) return;

  const student = courses[currentCourse][i];
  if (feesData[currentCourse] && feesData[currentCourse][student.roll]) {
    delete feesData[currentCourse][student.roll];
  }

  courses[currentCourse].splice(i, 1);
  saveAllData();
  loadCourse(currentCourse);
  showMsg("Student deleted");
}

function searchStudent() {
  if (!currentCourse || !courses[currentCourse]) return;
  const q = document.getElementById("searchBox").value.toLowerCase();
  const filtered = courses[currentCourse].filter(s =>
    s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q)
  );

  document.getElementById("courseTable").innerHTML = "";
  filtered.forEach((s) => {
    document.getElementById("courseTable").innerHTML += `
      <tr>
        <td>${s.name}</td>
        <td>${s.roll}</td>
        <td>${s.email}</td>
        <td>${s.dept}</td>
        <td>${s.phone}</td>
        <td></td>
      </tr>
    `;
  });
}

/* ===== ATTENDANCE ===== */
function goAttendance() {
  if (!currentCourse) return alert("Please select a course first");

  show("attendance");
  attendance = {};
  document.getElementById("attTitle").innerText = "Attendance - " + currentCourse;
  document.getElementById("attendanceCourseName").innerText = currentCourse;
  document.getElementById("attendanceStudentCount").innerText = courses[currentCourse].length;
  document.getElementById("summary").innerText = "Present: 0 | Absent: 0";

  const attTable = document.getElementById("attTable");
  attTable.innerHTML = "";

  courses[currentCourse].forEach((s, i) => {
    attTable.innerHTML += `
      <tr>
        <td>${s.roll}</td>
        <td>${s.name}</td>
        <td>
          <button class="att-btn present" onclick="mark(${i}, 'Present', this)">Present</button>
          <button class="att-btn absent" onclick="mark(${i}, 'Absent', this)">Absent</button>
        </td>
      </tr>
    `;
  });
}

function mark(i, value, btn) {
  attendance[i] = value;
  btn.parentElement.querySelectorAll("button").forEach(x => x.classList.remove("active"));
  btn.classList.add("active");

  const presentCount = Object.values(attendance).filter(x => x === "Present").length;
  const absentCount = Object.values(attendance).filter(x => x === "Absent").length;
  document.getElementById("summary").innerText = `Present: ${presentCount} | Absent: ${absentCount}`;
}

/* ===== FEE MANAGEMENT ===== */
function loadFeeCourseOptions() {
  const feeCourse = document.getElementById("feeCourse");
  feeCourse.innerHTML = "<option value=''>Select Course</option>";
  Object.keys(courses).forEach(c => {
    feeCourse.innerHTML += `<option value="${c}">${c}</option>`;
  });
}

function openFees(courseName = "") {
  show("fees");
  loadFeeCourseOptions();
  document.getElementById("feeDate").value = getToday();

  if (courseName && courses[courseName]) {
    document.getElementById("feeCourse").value = courseName;
    onFeeCourseChange();
  } else {
    updateFeeSummaryCards(0, 0, 0);
    document.getElementById("feeStudent").innerHTML = "<option value=''>Select Student</option>";
    document.getElementById("feeTable").innerHTML = "";
    document.getElementById("currentFeeStudentName").innerText = "Not Selected";
    document.getElementById("currentFeeStudentRoll").innerText = "Roll: -";
    document.getElementById("feeStatusText").innerText = "Not Selected";
    document.getElementById("feeStatusNote").innerText = "Select a student to view fee status.";
    document.getElementById("feeTransactionCount").innerText = "0";
  }
}

function onFeeCourseChange() {
  const selectedCourse = document.getElementById("feeCourse").value;
  const feeStudent = document.getElementById("feeStudent");
  feeStudent.innerHTML = "<option value=''>Select Student</option>";

  if (!selectedCourse || !courses[selectedCourse]) {
    updateFeeSummaryCards(0, 0, 0);
    document.getElementById("feeTable").innerHTML = "";
    return;
  }

  courses[selectedCourse].forEach(student => {
    feeStudent.innerHTML += `<option value="${student.roll}">${student.name} (${student.roll})</option>`;
  });

  updateCourseFeeCards(selectedCourse);
  resetFeeForm(false);
}

function onFeeStudentChange() {
  const courseName = document.getElementById("feeCourse").value;
  const roll = document.getElementById("feeStudent").value;

  if (!courseName || !roll) {
    document.getElementById("feeTable").innerHTML = "";
    document.getElementById("currentFeeStudentName").innerText = "Not Selected";
    document.getElementById("currentFeeStudentRoll").innerText = "Roll: -";
    document.getElementById("feeStatusText").innerText = "Not Selected";
    document.getElementById("feeStatusNote").innerText = "Select a student to view fee status.";
    document.getElementById("feeTransactionCount").innerText = "0";
    document.getElementById("feeTotal").value = "";
    return;
  }

  const record = getStudentFeeRecord(courseName, roll);
  document.getElementById("feeTotal").value = record.totalFee || "";
  renderFeeTable(courseName, roll);
}

function getStudentByRoll(courseName, roll) {
  if (!courses[courseName]) return null;
  return courses[courseName].find(s => s.roll === roll) || null;
}

function getStudentFeeRecord(courseName, roll) {
  if (!feesData[courseName]) feesData[courseName] = {};

  if (!feesData[courseName][roll]) {
    const student = getStudentByRoll(courseName, roll);
    feesData[courseName][roll] = {
      studentName: student ? student.name : "",
      roll: roll,
      totalFee: 0,
      payments: []
    };
  }

  const student = getStudentByRoll(courseName, roll);
  if (student) feesData[courseName][roll].studentName = student.name;

  return feesData[courseName][roll];
}

function getFeeTotals(record) {
  const totalFee = Number(record.totalFee || 0);
  const totalPaid = (record.payments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const due = Math.max(totalFee - totalPaid, 0);

  let status = "Unpaid";
  if (totalPaid === 0) status = "Unpaid";
  else if (due === 0 && totalFee > 0) status = "Paid";
  else status = "Partial";

  return { totalFee, totalPaid, due, status };
}

function updateFeeSummaryCards(totalFee, totalPaid, due) {
  document.getElementById("feeTotalCard").innerText = formatMoney(totalFee);
  document.getElementById("feePaidCard").innerText = formatMoney(totalPaid);
  document.getElementById("feeDueCard").innerText = formatMoney(due);
}

function updateCourseFeeCards(courseName) {
  if (!courseName || !courses[courseName]) {
    updateFeeSummaryCards(0, 0, 0);
    return;
  }

  let totalFee = 0;
  let totalPaid = 0;
  let due = 0;

  courses[courseName].forEach(student => {
    const record = getStudentFeeRecord(courseName, student.roll);
    const calc = getFeeTotals(record);
    totalFee += calc.totalFee;
    totalPaid += calc.totalPaid;
    due += calc.due;
  });

  updateFeeSummaryCards(totalFee, totalPaid, due);
}

function saveFeePayment(e) {
  e.preventDefault();

  const courseName = document.getElementById("feeCourse").value;
  const roll = document.getElementById("feeStudent").value;
  const totalFee = Number(document.getElementById("feeTotal").value || 0);
  const amount = Number(document.getElementById("feeAmount").value || 0);
  const mode = document.getElementById("feeMode").value;
  const date = document.getElementById("feeDate").value;
  const receiptNo = document.getElementById("receiptNo").value.trim();
  const notes = document.getElementById("feeNotes").value.trim();
  const editIndex = document.getElementById("feeEditIndex").value;

  if (!courseName) return alert("Please select a course");
  if (!roll) return alert("Please select a student");
  if (totalFee < 0) return alert("Total fee cannot be negative");
  if (amount <= 0) return alert("Amount paid must be greater than 0");
  if (!mode) return alert("Please select payment mode");
  if (!date) return alert("Please select payment date");
  if (!receiptNo) return alert("Please enter receipt number");

  const record = getStudentFeeRecord(courseName, roll);
  record.totalFee = totalFee;

  const paymentEntry = {
    receiptNo,
    date,
    mode,
    amount,
    notes
  };

  if (editIndex === "") {
    record.payments.push(paymentEntry);
  } else {
    record.payments[Number(editIndex)] = paymentEntry;
  }

  const totalsAfterSave = getFeeTotals(record);
  if (totalsAfterSave.totalPaid > totalsAfterSave.totalFee && totalsAfterSave.totalFee > 0) {
    if (!confirm("Paid amount is now more than total fee. Do you want to keep it?")) {
      if (editIndex === "") record.payments.pop();
      else onFeeStudentChange();
      return;
    }
  }

  saveAllData();
  updateCourseFeeCards(courseName);
  renderFeeTable(courseName, roll);
  resetFeeForm(false);
  document.getElementById("feeCourse").value = courseName;
  onFeeCourseChange();
  document.getElementById("feeStudent").value = roll;
  onFeeStudentChange();
  showMsg("Fee payment saved successfully");
}

function renderFeeTable(courseName, roll) {
  const feeTable = document.getElementById("feeTable");
  feeTable.innerHTML = "";

  const student = getStudentByRoll(courseName, roll);
  const record = getStudentFeeRecord(courseName, roll);
  const totals = getFeeTotals(record);

  document.getElementById("currentFeeStudentName").innerText = student ? student.name : "Unknown Student";
  document.getElementById("currentFeeStudentRoll").innerText = "Roll: " + roll;
  document.getElementById("feeTransactionCount").innerText = record.payments.length;

  let statusClass = "status-unpaid";
  if (totals.status === "Paid") statusClass = "status-paid";
  else if (totals.status === "Partial") statusClass = "status-partial";

  document.getElementById("feeStatusText").innerHTML = `<span class="${statusClass}">${totals.status}</span>`;
  document.getElementById("feeStatusNote").innerText =
    `Total Fee: ${formatMoney(totals.totalFee)} | Paid: ${formatMoney(totals.totalPaid)} | Due: ${formatMoney(totals.due)}`;

  if (!record.payments.length) {
    feeTable.innerHTML = `
      <tr>
        <td colspan="10">No payment record found for this student.</td>
      </tr>
    `;
    return;
  }

  let runningPaid = 0;

  record.payments.forEach((payment, index) => {
    runningPaid += Number(payment.amount || 0);
    const dueNow = Math.max(Number(record.totalFee || 0) - runningPaid, 0);

    let rowStatus = "Unpaid";
    let rowClass = "status-unpaid";
    if (runningPaid === 0) {
      rowStatus = "Unpaid";
      rowClass = "status-unpaid";
    } else if (dueNow === 0 && Number(record.totalFee || 0) > 0) {
      rowStatus = "Paid";
      rowClass = "status-paid";
    } else {
      rowStatus = "Partial";
      rowClass = "status-partial";
    }

    feeTable.innerHTML += `
      <tr>
        <td>${payment.receiptNo}</td>
        <td>${payment.date}</td>
        <td>${payment.mode}</td>
        <td>${formatMoney(payment.amount)}</td>
        <td>${formatMoney(record.totalFee)}</td>
        <td>${formatMoney(runningPaid)}</td>
        <td>${formatMoney(dueNow)}</td>
        <td><span class="${rowClass}">${rowStatus}</span></td>
        <td>${payment.notes || "-"}</td>
        <td>
          <button class="btn edit" onclick="editFeePayment(${index})">Edit</button>
          <button class="btn del" onclick="deleteFeePayment(${index})">Delete</button>
        </td>
      </tr>
    `;
  });
}

function editFeePayment(index) {
  const courseName = document.getElementById("feeCourse").value;
  const roll = document.getElementById("feeStudent").value;
  if (!courseName || !roll) return;

  const record = getStudentFeeRecord(courseName, roll);
  const payment = record.payments[index];
  if (!payment) return;

  document.getElementById("feeEditIndex").value = index;
  document.getElementById("feeTotal").value = record.totalFee || "";
  document.getElementById("feeAmount").value = payment.amount;
  document.getElementById("feeMode").value = payment.mode;
  document.getElementById("feeDate").value = payment.date;
  document.getElementById("receiptNo").value = payment.receiptNo;
  document.getElementById("feeNotes").value = payment.notes || "";
}

function deleteFeePayment(index) {
  const courseName = document.getElementById("feeCourse").value;
  const roll = document.getElementById("feeStudent").value;
  if (!courseName || !roll) return;
  if (!confirm("Delete this payment entry?")) return;

  const record = getStudentFeeRecord(courseName, roll);
  record.payments.splice(index, 1);

  saveAllData();
  updateCourseFeeCards(courseName);
  renderFeeTable(courseName, roll);
  resetFeeForm(false);
  showMsg("Payment entry deleted");
}

function resetFeeForm(clearSelectors = false) {
  document.getElementById("feeEditIndex").value = "";
  document.getElementById("feeAmount").value = "";
  document.getElementById("feeMode").value = "";
  document.getElementById("feeDate").value = getToday();
  document.getElementById("receiptNo").value = "";
  document.getElementById("feeNotes").value = "";

  if (clearSelectors) {
    document.getElementById("feeCourse").value = "";
    document.getElementById("feeStudent").innerHTML = "<option value=''>Select Student</option>";
    document.getElementById("feeTotal").value = "";
    document.getElementById("feeTable").innerHTML = "";
  }
}

function exportFees() {
  const courseName = document.getElementById("feeCourse").value;
  if (!courseName) return alert("Please select a course first");

  let csv = "Course,Roll,Student Name,Receipt No,Date,Mode,Amount Paid,Total Fee,Total Paid,Due,Status,Notes\n";

  if (!courses[courseName] || !courses[courseName].length) {
    alert("No students found in this course");
    return;
  }

  courses[courseName].forEach(student => {
    const record = getStudentFeeRecord(courseName, student.roll);
    const overall = getFeeTotals(record);

    if (!record.payments.length) {
      csv += `${courseName},${student.roll},${student.name},-,-,-,0,${record.totalFee || 0},0,${overall.due},${overall.status},-\n`;
    } else {
      let runningPaid = 0;
      record.payments.forEach(payment => {
        runningPaid += Number(payment.amount || 0);
        const dueNow = Math.max(Number(record.totalFee || 0) - runningPaid, 0);
        let rowStatus = "Unpaid";
        if (runningPaid === 0) rowStatus = "Unpaid";
        else if (dueNow === 0 && Number(record.totalFee || 0) > 0) rowStatus = "Paid";
        else rowStatus = "Partial";

        csv += `${courseName},${student.roll},${student.name},${payment.receiptNo},${payment.date},${payment.mode},${payment.amount},${record.totalFee || 0},${runningPaid},${dueNow},${rowStatus},"${payment.notes || ""}"\n`;
      });
    }
  });

  download(csv, `${courseName}-fee-report.csv`);
}

/* ===== EXPORT ===== */
function exportAttendance() {
  if (!currentCourse) return alert("Please select a course first");

  let csv = "Roll,Name,Status\n";
  courses[currentCourse].forEach((s, i) => {
    csv += `${s.roll},${s.name},${attendance[i] || ""}\n`;
  });
  download(csv, `${currentCourse}-attendance.csv`);
}

function exportStudents() {
  if (!currentCourse) return alert("Please select a course first");

  let csv = "Name,Roll,Email\n";
  courses[currentCourse].forEach(s => {
    csv += `${s.name},${s.roll},${s.email}\n`;
  });
  download(csv, `${currentCourse}-students.csv`);
}

function exportStudentsFull() {
  if (!currentCourse) {
    alert("Please select a course first");
    return;
  }

  let csv = "Course,Student Name,Roll Number,Department,Email,Phone\n";

  courses[currentCourse].forEach(s => {
    csv += `${currentCourse},${s.name},${s.roll},${s.dept},${s.email},${s.phone}\n`;
  });

  download(csv, `${currentCourse}_Student_Details.csv`);
}

function download(data, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
  a.download = filename;
  a.click();
}

/* ===== INIT ===== */
loadCourseOptions();
loadCourseButtons();
loadFeeCourseOptions();
updateStats();
document.getElementById("feeDate").value = getToday();
