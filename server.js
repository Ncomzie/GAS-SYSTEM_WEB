import express from "express";
import cors from "cors";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Dashboard API
app.get("/api/dashboard", (req, res) => {
  res.json({
    pressure: "78%",
    issues: 2,
    resolved: 5,
    notifications: 3
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});