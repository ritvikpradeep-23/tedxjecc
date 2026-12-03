// One serverless function for all admin endpoints. Vercel's Hobby plan caps a
// deployment at 12 functions, so /api/admin/check, /login, /logout and
// /settings are routed here instead of living in separate files.
import checkHandler from "../../lib/adminCheck.js";
import loginHandler from "../../lib/adminLogin.js";
import logoutHandler from "../../lib/adminLogout.js";
import settingsHandler from "../../lib/adminSettings.js";
import photosHandler from "../../lib/adminPhotos.js";

const ROUTES = {
  check: checkHandler,
  login: loginHandler,
  logout: logoutHandler,
  settings: settingsHandler,
  photos: photosHandler,
};

export default function handler(req, res) {
  const route = ROUTES[req.query?.action];
  if (!route) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  return route(req, res);
}
