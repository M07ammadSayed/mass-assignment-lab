const express = require("express");
const jwt = require("jsonwebtoken");
const app = express();
app.use(express.json());

const SECRET = "supersecret";

const users = [
	{ id: 1, name: "Attacker", email: "attacker@test.com", role: "user" },
	{ id: 2, name: "Victim", email: "victim@test.com", role: "user" },
];

app.post("/login", (req, res) => {
	const user = users.find((u) => u.id === req.body.userId);
	if (!user) return res.status(404).json({ error: "User not found" });
	const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "1h" });
	res.json({ token });
});

app.patch("/api/users/:id/profile", (req, res) => {
	const auth = req.headers.authorization?.split(" ")[1];
	if (!auth) return res.status(401).json({ error: "Unauthorized" });
	try {
		const decoded = jwt.verify(auth, SECRET);
		const user = users.find((u) => u.id === decoded.id);
		const { name, email } = req.body;
		if (name) user.name = name;
		if (email) user.email = email;
		res.json({ message: "Profile updated", user });
	} catch {
		res.status(401).json({ error: "Invalid token" });
	}
});

app.listen(3000, () => console.log("Server running on port 3000"));
