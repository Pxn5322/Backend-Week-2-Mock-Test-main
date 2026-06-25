let express = require("express");
let path = require("path");
const cors = require("cors");
const { Pool } = require("pg");
const { error } = require("console");
require("dotenv").config();
const { DATABASE_URL } = process.env;

let app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

app.put('/profile/:id', async (req, res) => {
  const { id } = req.params;
  const { email, password } = req.body;
  if (!email && !password) {
    return res.status(400).json({ error: "Please provide email or password to update." });
  }
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT username FROM users WHERE id = $1', [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    let query = "";
    let data = [];
    if (email && password) {
      if (password.length < 7) return res.status(400).json({ error: "Please provide password at least 6 character long." });
      query = "UPDATE users SET username = $1, password = $2 WHERE id = $3";
      data = [email, password, id];
    } else if (email) {
      query = "UPDATE users SET username = $1 WHERE id = $2";
      data = [email, id];
    } else {
      if (password.length < 7) return res.status(400).json({ error: "Please provide password at least 6 character long." });
      query = "UPDATE users SET password = $1 WHERE id = $2";
      data = [password, id];
    }

    const resultUpdate = await client.query(query, data);

    if (resultUpdate.rowCount === 0) {
      return res.status(400).json({ error: "Update failed." });
    }

    res.json({ message: "Success update user." })
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(3000, () => {
  console.log("App is listening on port 3000");
});


