import { config } from './config.js';
import { createApp } from './app.js';

createApp().listen(config.port, () => {
  console.log(`API VigiaSaúde em http://localhost:${config.port}`);
});
