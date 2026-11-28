export function getCurrentUser(req, res) {
  const { uid, email, name, picture } = req.user;
  res.json({ data: { uid, email, name, picture } });
}
