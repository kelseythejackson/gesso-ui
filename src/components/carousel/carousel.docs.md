# Carousel

`<sta-carousel>` shows a set of slides one at a time, with previous and next buttons, an
optional row of dots to pick a slide, and optional automatic rotation with a button to stop and
start it. It implements the
[WAI-ARIA APG Carousel pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/): a landmark
described as "carousel", slides described as "slide", rotation that stops for keyboard focus and
pauses for the mouse, and new slides announced while it isn't rotating.

Specification and design decisions: [`carousel.spec.md`](./carousel.spec.md).

```html
<!-- example: hero -->
<sta-carousel label="Featured" picker="tabs" class="sta-width--full">
  <sta-carousel-slide label="Winter offer">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">Winter offer</span>
        <strong class="sta-text--lg">20% off winter berths</strong>
        <p>Book by 31 December for stays until March.</p>
        <div><sta-button variant="primary">See winter rates</sta-button></div>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23cfe0f0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%235f8f6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
  <sta-carousel-slide label="New pontoon">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">New pontoon</span>
        <strong class="sta-text--lg">Pontoon C is open</strong>
        <p>Twenty new berths with shore power and water.</p>
        <div><sta-button variant="primary">Book a berth</sta-button></div>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23d9e6ee'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%236d8c5a'/%3E%3Crect y='136' width='400' height='64' fill='%233d6b8f'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
  <sta-carousel-slide label="Free Wi-Fi">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">Free Wi-Fi</span>
        <strong class="sta-text--lg">Free Wi-Fi on every pontoon</strong>
        <p>Join Harbourline-Guest; no password needed.</p>
        <div><sta-button variant="primary">How to connect</sta-button></div>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f6d7b0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f29a5b'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%237a9a6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
</sta-carousel>
```

## Usage

With a bundler:

```js
import 'staple-ui/carousel'; // registers <sta-carousel> and <sta-carousel-slide>
```

```html
<sta-carousel label="Featured stories">
  <sta-carousel-slide label="Spring sale">…</sta-carousel-slide>
  <sta-carousel-slide label="New in store">…</sta-carousel-slide>
  <sta-carousel-slide label="Free returns">…</sta-carousel-slide>
</sta-carousel>
```

Name the carousel with `label` (or point `labelledby` at a visible heading) and each slide with
`label`, or point the slide's `labelledby` at a heading inside it. Leave the words "carousel" and
"slide" out of the names: screen readers add them. A slide without a name is called "2 of 3".

### Carousel or something else?

A carousel hides most of its content, and many people never see past the first slide. Prefer
showing the content:

- **A grid of [Cards](/components/card/)** for a few items of equal weight.
- **[Tabs](/components/tabs/)** for a few panels people choose between, without rotation.
- **A carousel** for a short sequence that really needs one place on the page: a set of
  photographs, steps, or highlights.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it.

## Examples

### Basic

Previous and next buttons; the carousel wraps from the last slide to the first.

```html
<!-- example: default -->
<sta-carousel label="Getting started" class="sta-width--full">
  <sta-carousel-slide labelledby="step-1">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">Step 1 of 3</span>
        <h3 id="step-1">Create an account</h3>
        <p>It takes a minute, and you only need an email address.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23cfe0f0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%235f8f6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
  <sta-carousel-slide labelledby="step-2">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">Step 2 of 3</span>
        <h3 id="step-2">Add your boat</h3>
        <p>Its name and length, so we can offer the right berths.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23d9e6ee'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%236d8c5a'/%3E%3Crect y='136' width='400' height='64' fill='%233d6b8f'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
  <sta-carousel-slide labelledby="step-3">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">Step 3 of 3</span>
        <h3 id="step-3">Book your first berth</h3>
        <p>Choose dates and a pontoon, and pay at the office or online.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f6d7b0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f29a5b'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%237a9a6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
</sta-carousel>
```

### Dots to pick a slide

`picker="tabs"` adds a row of dots after the buttons. They're one Tab stop: the arrow keys move
between them and show each slide.

```html
<!-- example: tabs -->
<sta-carousel label="Gallery" picker="tabs" class="sta-width--full">
  <sta-carousel-slide label="Harbour at dawn">
    <figure class="sta-stack sta-gap--2" style="margin: 0">
      <img
        alt="Harbour at dawn"
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: 14rem; object-fit: cover"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f6d7b0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f29a5b'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%237a9a6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
      <figcaption class="sta-fg--subtle sta-text--sm">Harbour at dawn</figcaption>
    </figure>
  </sta-carousel-slide>
  <sta-carousel-slide label="Pontoon C">
    <figure class="sta-stack sta-gap--2" style="margin: 0">
      <img
        alt="Pontoon C"
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: 14rem; object-fit: cover"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23d9e6ee'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%236d8c5a'/%3E%3Crect y='136' width='400' height='64' fill='%233d6b8f'/%3E%3C/svg%3E"
      />
      <figcaption class="sta-fg--subtle sta-text--sm">Pontoon C</figcaption>
    </figure>
  </sta-carousel-slide>
  <sta-carousel-slide label="The lighthouse">
    <figure class="sta-stack sta-gap--2" style="margin: 0">
      <img
        alt="The lighthouse"
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: 14rem; object-fit: cover"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%231e2a44'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23e8e8f0'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%232c4a33'/%3E%3Crect y='136' width='400' height='64' fill='%23233a5a'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
      <figcaption class="sta-fg--subtle sta-text--sm">The lighthouse</figcaption>
    </figure>
  </sta-carousel-slide>
</sta-carousel>
```

### Automatic rotation

`autoplay` rotates the slides every `interval` milliseconds (6000 by default, at least 2000) and
adds a button to stop and start it, first in the row. Rotation stops when keyboard focus enters the
carousel and stays stopped until someone presses that button; it pauses while the mouse is over the
carousel and while the page is hidden. It starts stopped for people who prefer reduced motion.

```html
<!-- example: autoplay -->
<sta-carousel label="This week" autoplay picker="tabs" class="sta-width--full">
  <sta-carousel-slide label="Fireworks">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">This week</span>
        <strong class="sta-text--lg">Fireworks over the harbour</strong>
        <p>31 December, 23:30, from the outer wall.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%231e2a44'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23e8e8f0'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%232c4a33'/%3E%3Crect y='136' width='400' height='64' fill='%23233a5a'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
  <sta-carousel-slide label="Winter offer">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">This week</span>
        <strong class="sta-text--lg">20% off winter berths</strong>
        <p>Book by 31 December for stays until March.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23cfe0f0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%235f8f6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
  <sta-carousel-slide label="Free Wi-Fi">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">This week</span>
        <strong class="sta-text--lg">Free Wi-Fi on every pontoon</strong>
        <p>Join Harbourline-Guest; no password needed.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f6d7b0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f29a5b'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%237a9a6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
</sta-carousel>
```

### Reacting to changes

`sta-select` fires when a different slide shows, with the slide, its index, and its `cause`:
`'user'` for the buttons and dots, `'rotation'` for automatic rotation. `sta-toggle` fires when
someone presses the rotation button.

```html
<!-- example: events -->
<sta-carousel id="tour" label="Tour" class="sta-width--full">
  <sta-carousel-slide label="Welcome">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">Tour · 1 of 3</span>
        <strong class="sta-text--lg">Welcome to Harbourline</strong>
        <p>Book berths, pay fees, and get harbour news in one place.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23cfe0f0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%235f8f6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
  <sta-carousel-slide label="Your bookings">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">Tour · 2 of 3</span>
        <strong class="sta-text--lg">Your bookings</strong>
        <p>Every berth you have booked, with its dates and receipt.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23d9e6ee'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%236d8c5a'/%3E%3Crect y='136' width='400' height='64' fill='%233d6b8f'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
  <sta-carousel-slide label="Harbour news">
    <div
      class="sta-grid sta-grid--cols-2 sta-gap--4 sta-align--center sta-border sta-rounded--md"
      style="padding: 1.25rem"
    >
      <div class="sta-stack sta-gap--2">
        <span class="sta-fg--subtle sta-text--sm">Tour · 3 of 3</span>
        <strong class="sta-text--lg">Harbour news</strong>
        <p>Works, events, and weather warnings, as they happen.</p>
      </div>
      <img
        alt=""
        width="400"
        height="200"
        class="sta-rounded--md"
        style="inline-size: 100%; block-size: auto"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f6d7b0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f29a5b'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%237a9a6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
      />
    </div>
  </sta-carousel-slide>
</sta-carousel>
<p id="tour-status">Showing “Welcome”.</p>
<script>
  {
    const tour = document.querySelector('#tour');
    tour.addEventListener('sta-select', (event) => {
      const by = event.detail.cause === 'user' ? 'chosen by you' : event.detail.cause;
      document.querySelector('#tour-status').textContent =
        `Showing “${event.detail.slide.label}” (${by}).`;
    });
  }
</script>
```

### Not a landmark

A carousel is a named landmark (`region`) by default, as in APG's examples, so screen reader
users can jump to it. On a page with several carousels, use `group` so they don't crowd the
landmark list.

```html
<!-- example: group -->
<section class="sta-stack sta-gap--3 sta-width--full">
  <h3>You might also need</h3>
  <sta-carousel label="Related products" group>
    <sta-carousel-slide label="Lines and fenders">
      <div class="sta-grid sta-grid--cols-3 sta-gap--3">
        <div class="sta-stack sta-gap--1">
          <img
            alt=""
            width="400"
            height="200"
            class="sta-rounded--md"
            style="inline-size: 100%; block-size: auto"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23cfe0f0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%235f8f6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
          />
          <span>Mooring line, 12 m</span>
          <span class="sta-fg--subtle sta-text--sm">$48</span>
        </div>
        <div class="sta-stack sta-gap--1">
          <img
            alt=""
            width="400"
            height="200"
            class="sta-rounded--md"
            style="inline-size: 100%; block-size: auto"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23d9e6ee'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%236d8c5a'/%3E%3Crect y='136' width='400' height='64' fill='%233d6b8f'/%3E%3C/svg%3E"
          />
          <span>Fender, cylinder</span>
          <span class="sta-fg--subtle sta-text--sm">$24</span>
        </div>
        <div class="sta-stack sta-gap--1">
          <img
            alt=""
            width="400"
            height="200"
            class="sta-rounded--md"
            style="inline-size: 100%; block-size: auto"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f6d7b0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f29a5b'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%237a9a6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
          />
          <span>Boat hook</span>
          <span class="sta-fg--subtle sta-text--sm">$32</span>
        </div>
      </div>
    </sta-carousel-slide>
    <sta-carousel-slide label="Safety">
      <div class="sta-grid sta-grid--cols-3 sta-gap--3">
        <div class="sta-stack sta-gap--1">
          <img
            alt=""
            width="400"
            height="200"
            class="sta-rounded--md"
            style="inline-size: 100%; block-size: auto"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%231e2a44'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23e8e8f0'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%232c4a33'/%3E%3Crect y='136' width='400' height='64' fill='%23233a5a'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
          />
          <span>Life jacket</span>
          <span class="sta-fg--subtle sta-text--sm">$85</span>
        </div>
        <div class="sta-stack sta-gap--1">
          <img
            alt=""
            width="400"
            height="200"
            class="sta-rounded--md"
            style="inline-size: 100%; block-size: auto"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23cfe0f0'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%235f8f6e'/%3E%3Crect y='136' width='400' height='64' fill='%234f7fa6'/%3E%3Cpath d='M220 136h60l-10 12h-40z' fill='%23ffffff'/%3E%3Cpath d='M248 136v-40l22 36z' fill='%23ffffff'/%3E%3C/svg%3E"
          />
          <span>Throw line</span>
          <span class="sta-fg--subtle sta-text--sm">$36</span>
        </div>
        <div class="sta-stack sta-gap--1">
          <img
            alt=""
            width="400"
            height="200"
            class="sta-rounded--md"
            style="inline-size: 100%; block-size: auto"
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23d9e6ee'/%3E%3Ccircle cx='300' cy='60' r='26' fill='%23f2c46d'/%3E%3Cpath d='M0 120q100-40 200 0v80H0z' fill='%236d8c5a'/%3E%3Crect y='136' width='400' height='64' fill='%233d6b8f'/%3E%3C/svg%3E"
          />
          <span>Hand flare</span>
          <span class="sta-fg--subtle sta-text--sm">$18</span>
        </div>
      </div>
    </sta-carousel-slide>
  </sta-carousel>
</section>
```

### Another language

Every word the carousel adds is an attribute, and `slideLabelFormatter` names unnamed slides.

```html
<!-- example: localized -->
<sta-carousel
  id="es"
  lang="es"
  label="Destacados"
  role-description="carrusel"
  slide-role-description="diapositiva"
  previous-label="Diapositiva anterior"
  next-label="Diapositiva siguiente"
  start-label="Iniciar presentación automática"
  stop-label="Detener presentación automática"
  picker-label="Elegir diapositiva"
  picker="tabs"
  class="sta-width--full"
>
  <sta-carousel-slide>
    <p class="sta-border sta-rounded--md" style="padding: 1.5rem; margin: 0">Uno</p>
  </sta-carousel-slide>
  <sta-carousel-slide>
    <p class="sta-border sta-rounded--md" style="padding: 1.5rem; margin: 0">Dos</p>
  </sta-carousel-slide>
</sta-carousel>
<script>
  customElements.whenDefined('sta-carousel').then(() => {
    document.querySelector('#es').slideLabelFormatter = (n, total) => `${n} de ${total}`;
  });
</script>
```

### Theming with tokens

The buttons use Button's `--sta-button-*` tokens; the dots and the fade have their own.

```html
<!-- example: theming-tokens -->
<style>
  .quiet-carousel {
    --sta-button-bg: var(--sta-color-surface);
    --sta-button-fg: var(--sta-color-text);
    --sta-button-border-color: var(--sta-color-border);
    --sta-carousel-tab-color-selected: var(--sta-color-text);
    --sta-carousel-transition: 0s;
  }
</style>
<sta-carousel class="quiet-carousel sta-width--full" label="Quotes" picker="tabs">
  <sta-carousel-slide label="First quote">
    <blockquote style="margin: 0">“Small and sturdy.”</blockquote>
  </sta-carousel-slide>
  <sta-carousel-slide label="Second quote">
    <blockquote style="margin: 0">“Exactly what we needed.”</blockquote>
  </sta-carousel-slide>
</sta-carousel>
```

## Keyboard

| Key                       | Action                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| Tab / Shift + Tab         | Through the rotation button, previous, next, the dots (one stop), then the slide's content |
| Enter / Space on a button | Stops or starts rotation, or shows the previous / next slide; focus stays on the button    |
| Right / Left on the dots  | The next / previous slide, wrapping (swapped in right-to-left)                             |
| Home / End on the dots    | The first / last slide                                                                     |

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

### `<sta-carousel>`

| Property                                                               | Attribute                                    | Type                   | Default                     | Description                                            |
| ---------------------------------------------------------------------- | -------------------------------------------- | ---------------------- | --------------------------- | ------------------------------------------------------ |
| `label`                                                                | `label`                                      | `string`               | none                        | The carousel's name, without the word "carousel".      |
| `labelledby`                                                           | `labelledby`                                 | `string`               | none                        | The ID of a visible label; wins over `label`.          |
| `index`                                                                | `index`                                      | `number`               | `0`                         | The shown slide (0-based); setting it fires no events. |
| `autoplay`                                                             | `autoplay`                                   | `boolean`              | `false`                     | Rotates automatically, with a stop / start button.     |
| `interval`                                                             | `interval`                                   | `number`               | `6000`                      | Milliseconds per slide while rotating (at least 2000). |
| `picker`                                                               | `picker`                                     | `'none' \| 'tabs'`     | `'none'`                    | Dots for choosing a slide.                             |
| `group`                                                                | `group`                                      | `boolean`              | `false`                     | Not a landmark: the `group` role instead of `region`.  |
| `playing`                                                              | none                                         | `boolean`              | n/a                         | Read-only: rotating right now.                         |
| `slides`                                                               | none                                         | `StaCarouselSlide[]`   | n/a                         | Read-only: the slides.                                 |
| `roleDescription`, `slideRoleDescription`                              | `role-description`, `slide-role-description` | `string`               | locale: `carousel`, `slide` | The words for "carousel" and "slide".                  |
| `previousLabel`, `nextLabel`, `startLabel`, `stopLabel`, `pickerLabel` | `previous-label`, …                          | `string`               | locale terms                | The controls' names.                                   |
| `slideLabelFormatter`                                                  | none                                         | `(n, total) => string` | locale: `slideOf`           | Names slides that have no `label`.                     |

Methods: `next()`, `previous()`, `goTo(index)` (wrapping, no events), `play()`, `pause()` (as the
rotation button, no events).

Events: `sta-select` (`{ slide, index, cause }`), `sta-toggle` (`{ pressed }`).

Parts: `base`, `controls`, `rotation`, `previous`, `next`, `picker`, `tab`, `slides`.

### `<sta-carousel-slide>`

`label`, `labelledby` (a heading inside the slide). Part: `base`.

### Tokens

| Token                               | Falls back to                    |
| ----------------------------------- | -------------------------------- |
| `--sta-carousel-gap`                | `--sta-space-2`                  |
| `--sta-carousel-tab-size`           | `--sta-space-3`                  |
| `--sta-carousel-tab-color`          | `--sta-color-border`             |
| `--sta-carousel-tab-color-selected` | `--sta-color-action-bg`          |
| `--sta-carousel-transition`         | `--sta-motion-duration-medium`   |
| `--sta-button-*`                    | As in Button (the three buttons) |

## Accessibility notes

- **Roles:** the carousel is a named `region` (or `group`) described as "carousel"; each slide a
  `group` described as "slide" (a `tabpanel` with dots), named by its label or "2 of 3".
- **Only the shown slide is on the page:** the others are hidden, so screen readers and the Tab
  key never reach a slide that isn't visible.
- **Announcements:** while the carousel isn't rotating, a newly shown slide is announced (a polite
  live region); while it rotates, nothing is announced, so it doesn't interrupt.
- **Rotation control** (WCAG 2.2.2): the stop / start button comes first and is named for what it
  will do. Focus inside the carousel stops rotation for good, until the button; the mouse only
  pauses it.
- **Buttons don't move focus**, so people can press next again and again.
- **Targets** are at least 24 × 24 CSS px, dots included.
- **Windows Contrast themes:** the buttons keep their edges, and the selected dot uses Highlight.

## Known limits

- **One slide at a time**; no peeking at the next slide.
- **No swiping** on touch screens: use the buttons or dots.
- **No buttons-per-slide picker** (APG's "grouped" style, a Tab stop per slide); the dots are one
  stop.
- **Slide announcements** in a shadow root's live region are confirmed per screen reader in
  testing; they may be read in full.

## Do and don't

- **Do** prefer showing content over hiding it in a carousel.
- **Do** name the carousel and each slide, without "carousel" or "slide".
- **Do** keep `autoplay` off unless rotation really helps, and give each slide time to read.
- **Don't** put essential information only in a slide people may never see.
- **Don't** shorten `interval` for long slides; people need time to read them.
