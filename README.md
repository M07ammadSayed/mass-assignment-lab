# Mass Assignment Vulnerability Lab

A hands-on demonstration of **OWASP API Security #6: Mass Assignment**, showing how an attacker can escalate privileges by injecting unauthorized fields into an API request — and how to fix it with field whitelisting.

## 🎯 What is Mass Assignment?

Mass Assignment occurs when an API blindly binds client-provided data (like a request body) directly to internal objects or database models, without restricting which fields are allowed to be set. This lets an attacker inject fields the API never intended to expose — such as `role`, `isAdmin`, or `balance`.

## 🔬 The Vulnerability

This lab simulates a simple user profile update endpoint:

```
PATCH /api/users/:id/profile
```

The endpoint is designed to let users update their `name` and `email`. However, the vulnerable implementation does this:

```javascript
Object.assign(user, req.body);
```

This blindly merges **every field** in the request body into the user object — including fields the client should never control.

### Proof of Concept

**Request:**

```json
PATCH /api/users/1/profile
Authorization: Bearer <valid_user_token>

{
  "name": "Attacker",
  "email": "attacker@test.com",
  "role": "admin"
}
```

**Response (vulnerable):**

```json
{
  "message": "Profile updated",
  "user": {
    "id": 1,
    "name": "Attacker",
    "email": "attacker@test.com",
    "role": "admin"
  }
}
```

A standard user just escalated themselves to `admin` — with a single request.

## ✅ The Fix

Never trust the entire request body. Explicitly whitelist which fields the client is allowed to modify:

```javascript
const { name, email } = req.body;
if (name) user.name = name;
if (email) user.email = email;
```

Any field outside this whitelist — including `role` — is silently ignored.

### Result After Fix

**Same malicious request → Response:**

```json
{
  "message": "Profile updated",
  "user": {
    "id": 1,
    "name": "Attacker",
    "email": "attacker@test.com",
    "role": "user"
  }
}
```

`role` remains untouched, regardless of what the client attempts to send.

## 🛠️ Tech Stack

- Node.js
- Express
- jsonwebtoken (JWT authentication)

## 🚀 Running the Lab

```bash
npm install
node server.js
```

Server runs on `http://localhost:3000`

### Endpoints

| Method | Endpoint                  | Description                       |
|--------|----------------------------|------------------------------------|
| POST   | `/login`                   | Returns a JWT for a given userId  |
| PATCH  | `/api/users/:id/profile`   | Updates user profile              |

## 📚 Key Takeaways

- **Never** pass `req.body` directly to a database update or `Object.assign()`.
- Always **whitelist** the exact fields an endpoint is allowed to modify.
- Sensitive fields (`role`, `isAdmin`, `balance`, `permissions`) should **never** be client-modifiable through a public-facing endpoint.
- Consider using a DTO (Data Transfer Object) or schema validation library (e.g. `zod`, `joi`) to enforce this at the framework level.

## 🔗 Related

This lab is part of a series exploring OWASP API Security Top 10 vulnerabilities through hands-on labs, including BOLA (Broken Object Level Authorization) and JWT security hardening.

---

**Disclaimer:** This is an intentionally vulnerable application built for educational purposes only. Do not deploy in production or expose to the public internet.