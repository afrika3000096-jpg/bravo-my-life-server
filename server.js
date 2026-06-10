const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("MongoDB Error:", err.message));

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  premium: { type: Boolean, default: false },
  answers: { type: Object, default: {} },
  buckets: { type: Array, default: [] },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", userSchema);

app.get("/", (req, res) => {
  res.json({
    app: "Bravo My Life",
    status: "running",
    database: mongoose.connection.readyState === 1 ? "connected" : "not connected"
  });
});

app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ success: false, message: "이메일과 비밀번호를 입력하세요." });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.json({ success: false, message: "이미 가입된 이메일입니다." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      email,
      password: hashedPassword,
      premium: false,
      answers: {},
      buckets: []
    });

    res.json({
      success: true,
      message: "회원가입 완료"
    });
  } catch (error) {
    res.json({
      success: false,
      message: "회원가입 오류",
      error: error.message
    });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ success: false, message: "이메일과 비밀번호를 입력하세요." });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: "가입되지 않은 이메일입니다." });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.json({ success: false, message: "비밀번호가 맞지 않습니다." });
    }

    res.json({
      success: true,
      message: "로그인 성공",
      email: user.email,
      premium: user.premium,
      answers: user.answers,
      buckets: user.buckets
    });
  } catch (error) {
    res.json({
      success: false,
      message: "로그인 오류",
      error: error.message
    });
  }
});

app.post("/save", async (req, res) => {
  try {
    const { email, answers, buckets } = req.body;

    if (!email) {
      return res.json({ success: false, message: "로그인이 필요합니다." });
    }

    await User.findOneAndUpdate(
      { email },
      { answers, buckets },
      { new: true }
    );

    res.json({
      success: true,
      message: "저장 완료"
    });
  } catch (error) {
    res.json({
      success: false,
      message: "저장 오류",
      error: error.message
    });
  }
});

app.post("/premium", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.json({ success: false, message: "로그인이 필요합니다." });
    }

    await User.findOneAndUpdate(
      { email },
      { premium: true },
      { new: true }
    );

    res.json({
      success: true,
      message: "프리미엄 활성화 완료",
      premium: true
    });
  } catch (error) {
    res.json({
      success: false,
      message: "프리미엄 처리 오류",
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log("Bravo My Life Server Running");
});