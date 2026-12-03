// Adapted from the MIT-licensed Craféx Hero.jsx poster entrance for a single studio image.
export function posterTimeline(gsap, hero, media, poster) {
  gsap.from(media, { clipPath: 'inset(0 0 9% 0)', duration: .68, ease: 'expo.out', clearProps: 'clipPath' });
  gsap.to(poster, {
    scale: 1.07, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top -55px', end: 'bottom 55%', scrub: .8 },
  });
}
