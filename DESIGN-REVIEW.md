# VELORYZ Studio V2 design review

The build supports three directions. Open the homepage with `?direction=saffron`, `?direction=paper` or `?direction=foundry` to display the comparison controls. The selected direction follows navigation in the same tab. Saffron is the review default.

| Direction | Visual approach |
| --- | --- |
| Saffron Workshop | Warm yellow paper, vermilion actions, a strong sans-serif headline and exposed grid rules. |
| Paper & Vermilion | Warm white, high-contrast serif typography, hairlines and a restrained red accent. |
| Foundry | Espresso and brass with an image-first hero and upper-case technical display type. |

The existing 700-frame scarf film plays in the homepage hero on compatible devices. A smaller WebM supports other browsers and mobile. Visitors can pause it or rotate a projected cloth study with drag or the angle slider. The 1,000-frame scroll sequence is still available.

The project tour supports four keyboard-accessible stages, manual controls, play/pause/replay and a link to the interactive staging example. It plays for 60 seconds in an active tab. A visitor inspecting a focused panel can continue manually.

The Motion Hub source comes from Studio V1 at `57906858cdf3115464d1cf209977d7195a33aa1c`. V2 provides its own navigation, footer, design-library links, previews and motion settings. The port keeps fourteen chapters. The Test Track was removed from public discovery and its former route opens the Hub.

## Local preview

```bash
python -m http.server 8080 --directory dist
```

Open `http://localhost:8080/?direction=saffron` and switch directions through the comparison bar.

## QA

The build check covered 470 HTML files, 37,763 shared navigation entries and all 110 credited live design references. It found zero issues. Chromium verified autoplay on desktop and mobile, manual scarf orbit, the timed tour including replay, desktop and 390 px layouts for all three directions, the V1 Motion Hub and the old track redirect. The project enquiry and native-interaction regression checks also passed.
