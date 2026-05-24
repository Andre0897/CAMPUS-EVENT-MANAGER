const db = require('../db');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
  const { username, password } = req.body;

  const hashed = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, hashed],
    (err) => {
      if (err) return res.json({ message: "Error registering user" });
      res.json({ message: "User registered!" });
    }
  );
};

exports.login = (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {

      if (results.length === 0)
        return res.json({ message: "User not found" });

      const user = results[0];

      const valid = await bcrypt.compare(password, user.password);

      if (!valid)
        return res.json({ message: "Wrong password" });

      let role = username === "admin" ? "admin" : "user";

      res.json({ message: "Login success", user: username, role });
    }
  );
};