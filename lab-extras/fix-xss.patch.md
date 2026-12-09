# Fix for the /greet cross-site scripting problem

In server.js, replace the /greet route with:

```js
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

app.get("/greet", (req, res) => {
  const name = escapeHtml(req.query.name || "friend");
  res.send("<h1>Hello, " + name + "!</h1>");
});
```

And replace the hard-coded password with an environment variable:

```js
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
```
