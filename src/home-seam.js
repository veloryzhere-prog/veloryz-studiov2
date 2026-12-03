import { mountSeam } from './seams.js';
const fabric=document.querySelector('.scarf-fabric');
const motion=document.querySelector('#motion');
mountSeam(fabric,fabric.querySelector('img'),motion,'mist');
