import { ViewerController } from './ViewerController.js';

const viewer = new ViewerController(document.querySelector('.model-stage'));
viewer.start();
window.addEventListener('pagehide', () => viewer.destroy(), {once: true});
