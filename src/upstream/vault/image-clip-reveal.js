// GSAP Vault Image Clip Reveal (f05), MIT, adapted to VELORYZ's Studio Notes.
// https://gsapvault.com/effects/image-clip-reveal
const clips = [
  'polygon(0 0, 0 0, 0 100%, 0 100%)',
  'polygon(0 100%, 100% 100%, 100% 100%, 0 100%)',
  'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)',
];
const open = 'polygon(0 0, 100% 0, 100% 100%, 0 100%)';

export function revealEditorialPhotos(photos, gsap, ScrollTrigger) {
  photos.forEach((photo, index) => ScrollTrigger.create({
    trigger: photo, start: 'top 91%', once: true,
    onEnter() {
      const image = photo.querySelector('img');
      const reveal = gsap.timeline({ defaults: { clearProps: 'clipPath,scale' } });
      reveal.fromTo(photo,{clipPath:clips[index % clips.length]}, {clipPath:open,duration:.69,ease:'expo.inOut'},0);
      reveal.fromTo(image,{scale:1.12},{scale:1,duration:.87,ease:'power3.out'},0);
    },
  }));
}
