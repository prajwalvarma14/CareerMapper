import { GooCursor } from './cursor.js';

const cursorEl = document.querySelector('.cursor');

// Initialize cursor
const goo = new GooCursor(cursorEl);

// Trigger animation only on the theme toggle button
window.addEventListener('click', (e) => {
    if (!e.target.closest('#theme-btn')) {
        return;
    }
    
    gsap.
    timeline()
    .addLabel('start', 0)
    .to(goo.DOM.cells, {
        duration: 1,
        ease: 'power4',
        opacity: 1,
        stagger: {
            from: [...goo.DOM.cells].indexOf(goo.getCellAtCursor()),
            each: 0.02,
            grid: [goo.rows,goo.columns]
        }
    }, 'start')
    .to(goo.DOM.cells, {
        duration: 1,
        ease: 'power1',
        opacity: 0,
        stagger: {
            from: [...goo.DOM.cells].indexOf(goo.getCellAtCursor()),
            each: 0.03,
            grid: [goo.rows,goo.columns]
        }
    }, 'start+=0.3')
});
