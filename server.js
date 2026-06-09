const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    app: "Bravo My Life",
    status: "running"
  });
});

app.post("/register", (req, res) => {
  const { email } = req.body;

  res.json({
    success: true,
    message: "회원가입 완료",
    email
  });
});

app.post("/login", (req, res) => {
  const { email } = req.body;

  res.json({
    success: true,
    message: "로그인 성공",
    email
  });
});

app.listen(3000, () => {
  console.log("Bravo My Life Server Running");
});