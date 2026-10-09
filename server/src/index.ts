import { createApp } from './app';
import { env } from './config/env';

const app = createApp();

// Bind to 0.0.0.0 (not just localhost) so a phone on the same Wi-Fi network
// can reach this server through the computer's LAN IP — the default
// "localhost only" binding would otherwise refuse those connections outright.
app.listen(env.PORT, '0.0.0.0', () => {
  console.log(`PCT API listening on http://localhost:${env.PORT} (also reachable on your LAN IP for phones on the same Wi-Fi)`);
});
