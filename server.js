const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());

const filePath = path.join(__dirname, "data", "student.json");

const readStudents = () => {
  const data = fs.readFileSync(filePath, "utf-8");
  if (!data.trim()) {
    return [];
  }
  return JSON.parse(data);
};

const writeStudents = (students) => {
  fs.writeFileSync(filePath, JSON.stringify(students, null, 2));
};

app.post("/students", (req, res) => {
  const { id, name, course } = req.body;

  if (!id || !name || !course) {
    console.log(req.body)
    return res.status(400).json({ message: "All fields are required" });
  }

  const students = readStudents();

  const exists = students.find((s) => s.id === id);
  if (exists) {
    return res.status(409).json({ message: "Student already exists" });
  }

  students.push({ id, name, course });
  writeStudents(students);

  res.status(201).json({ message: "Student added successfully" });
});

app.get("/students", (req, res) => {
  const students = readStudents();
  res.json(students);
});

app.get("/students/:id", (req, res) => {
  const students = readStudents();
  const student = students.find((s) => s.id === req.params.id);

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  res.json(student);
});


app.put("/students/:id", (req, res) => {
  const { name, course } = req.body;
  const students = readStudents();

  const index = students.findIndex((s) => s.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  students[index] = {
    ...students[index],
    name: name || students[index].name,
    course: course || students[index].course,
  };

  writeStudents(students);
  res.json({ message: "Student updated successfully" });
});


app.delete("/students/:id", (req, res) => {
  const students = readStudents();
  const filteredStudents = students.filter((s) => s.id !== req.params.id);

  if (students.length === filteredStudents.length) {
    return res.status(404).json({ message: "Student not found" });
  }

  writeStudents(filteredStudents);
  res.json({ message: "Student deleted successfully" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
