# Avatar

`<sta-avatar>` is a small round (or rounded-square) picture of a person, a team, or an account.
It shows a photo when there is one, the person's initials while the photo loads or when there
isn't one, and a person icon when there are no initials. It can carry a [Badge](/components/badge/)
for a presence dot or an unread count.

An avatar is an image with one name, `label`, read the same way whether the photo has loaded,
failed, or is still on its way. Without `label` it is decorative and hidden from screen readers:
use that when the person's name is already written next to it. An avatar takes no focus and does
nothing when pressed; put it in a link or button, which it then names.

Specification and design decisions: [`avatar.spec.md`](./avatar.spec.md). Visual specification:
[`avatar.visual.md`](./avatar.visual.md).

```html
<!-- example: hero -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Crew of Sea Otter</strong>
  <ul class="sta-reset-list sta-stack sta-gap--3">
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar
        label="Ada Moreno"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23cfe5da'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%231f6f52'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23c68863'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%233b2a20'/%3E%3C/svg%3E"
      >
        <sta-badge slot="badge" dot variant="success" label="Online"></sta-badge>
      </sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Ada Moreno</span>
        <span class="sta-fg--subtle sta-text--sm">Skipper</span>
      </div>
    </li>
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar label="Sam Rivera">
        <sta-badge slot="badge" variant="danger" solid count="3" label="3 unread"></sta-badge>
      </sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Sam Rivera</span>
        <span class="sta-fg--subtle sta-text--sm">Mate</span>
      </div>
    </li>
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23dbe3f4'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%233451a1'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23f1c9a5'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%231d1d1f'/%3E%3C/svg%3E"
      ></sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Kai Tanaka</span>
        <span class="sta-fg--subtle sta-text--sm">Crew</span>
      </div>
    </li>
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar initials="HO" shape="square"></sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Harbour office</span>
        <span class="sta-fg--subtle sta-text--sm">Contact</span>
      </div>
    </li>
  </ul>
</section>
```

## Usage

With a bundler:

```js
import 'staple-ui/avatar'; // registers <sta-avatar>
```

```html
<sta-avatar label="Ana Silva" src="/people/ana-silva.jpg"></sta-avatar>
```

Until the photo loads, and if it fails, the avatar shows "AS", taken from `label`. Screen readers
read "Ana Silva, image" in every case.

### Avatar or something else?

- **Avatar** for a person's or team's picture that needs a fallback, initials, or a badge.
- **A native `<img>`** with the [frame utilities](/utilities/#frame) (`sta-frame sta-frame--1x1
sta-rounded--full`) for a round picture that will always load and needs no fallback.
- **[Badge](/components/badge/)** on its own for a status with no picture.

### Plain HTML setup

Every example on this page runs in plain HTML. Set up a test page once, as described in
[Get started](/get-started/#use-in-plain-html), then paste an example into it. The examples draw
their pictures as inline SVG, so they work without image files; with photos, give `src` a URL as in
Usage.

## Examples

### Initials

Without `src`, the avatar shows initials from `label`: the first letter of the first and last
words, upper-cased for the page's language. A one-word name gives one letter. Set `initials` to
choose them yourself.

```html
<!-- example: initials -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Comments</strong>
  <ul class="sta-reset-list sta-stack sta-gap--3">
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar label="Ana Silva"></sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Ana Silva · 2 h</span>
        <span class="sta-fg--subtle sta-text--sm"
          >Can we move to berth C14 for the extra length?</span
        >
      </div>
    </li>
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar label="Bo Li"></sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Bo Li · 1 h</span>
        <span class="sta-fg--subtle sta-text--sm">C14 is free from Friday.</span>
      </div>
    </li>
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar label="María José García" initials="MJ"></sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>María José García · now</span>
        <span class="sta-fg--subtle sta-text--sm">Thanks, booked.</span>
      </div>
    </li>
  </ul>
</section>
```

Initials are built from whole characters, so accented letters, scripts without spaces ("李" for
李小龙), and emoji are never cut in half. Keep `initials` to one or two characters.

### Photos

`src` is the photo's URL; `srcset` gives a sharper one for high-density screens. The photo fades in
over the initials once it has loaded (instantly with reduced motion), and is cropped to fill the
shape.

```html
<!-- example: photos -->
<section class="sta-stack sta-gap--3 sta-width--full">
  <strong>Harbour team</strong>
  <ul class="sta-grid sta-grid--cols-3 sta-gap--3 sta-reset-list" role="list">
    <li class="sta-stack sta-gap--1 sta-align--center">
      <sta-avatar
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23f4e3d0'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%238a4b2a'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23e8b896'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%239a9a9a'/%3E%3C/svg%3E"
        style="--sta-avatar-size: 64px"
      ></sta-avatar>
      <span>Grace Hopper</span><span class="sta-fg--subtle sta-text--sm">Harbour master</span>
    </li>
    <li class="sta-stack sta-gap--1 sta-align--center">
      <sta-avatar
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23e6e0f4'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%235a3f9a'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23a86f4c'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%232a1d14'/%3E%3C/svg%3E"
        style="--sta-avatar-size: 64px"
      ></sta-avatar>
      <span>Tom Ellis</span><span class="sta-fg--subtle sta-text--sm">Dock hand</span>
    </li>
    <li class="sta-stack sta-gap--1 sta-align--center">
      <sta-avatar
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23f4dbe0'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%23a13451'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23f1c9a5'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%23b3542a'/%3E%3C/svg%3E"
        style="--sta-avatar-size: 64px"
      ></sta-avatar>
      <span>Lena Park</span><span class="sta-fg--subtle sta-text--sm">Office</span>
    </li>
  </ul>
</section>
```

`loading="lazy"` waits until the avatar is near the screen, as on a native `<img>`; use it for
long lists. `referrerpolicy` is passed to the image too.

### Shapes

`shape="square"` draws a rounded square, the usual shape for teams, organizations, and
workspaces.

```html
<!-- example: shapes -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Your clubs</strong>
  <ul class="sta-reset-list sta-stack sta-gap--3">
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar initials="PS" shape="square"></sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Penzance Sailing Club</span>
        <span class="sta-fg--subtle sta-text--sm">312 members</span>
      </div>
    </li>
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar
        shape="square"
        src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 80 80%27%3E%3Crect width=%2780%27 height=%2780%27 fill=%27%231e2a44%27/%3E%3Ccircle cx=%2740%27 cy=%2736%27 r=%2714%27 fill=%27%23f4c542%27/%3E%3Crect y=%2756%27 width=%2780%27 height=%2724%27 fill=%27%23233a5a%27/%3E%3C/svg%3E"
      ></sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Night watch</span>
        <span class="sta-fg--subtle sta-text--sm">Team · 6 people</span>
      </div>
    </li>
  </ul>
</section>
```

### Sizes

The size comes from `--sta-avatar-size` (40px by default). Initials and the icon scale with it;
initials never go below 12px.

```html
<!-- example: sizes -->
<p class="sta-cluster">
  <sta-avatar label="Ana Silva" style="--sta-avatar-size: 24px"></sta-avatar>
  <sta-avatar label="Ana Silva" style="--sta-avatar-size: 32px"></sta-avatar>
  <sta-avatar label="Ana Silva"></sta-avatar>
  <sta-avatar label="Ana Silva" style="--sta-avatar-size: 56px"></sta-avatar>
  <sta-avatar
    label="Ana Silva"
    style="--sta-avatar-size: 80px"
    src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23cfe5da'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%231f6f52'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23c68863'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%233b2a20'/%3E%3C/svg%3E"
  ></sta-avatar>
</p>
```

### Presence and counts

Put a [Badge](/components/badge/) in the `badge` slot. The avatar places it on the shape's edge,
with an outline in the page color so it stands out from the photo. Write it without `corner`,
and give a dot words with `label`. The badge is read after the avatar's name ("Ana Silva, Online").

```html
<!-- example: presence-and-counts -->
<section
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Messages</strong>
  <ul class="sta-reset-list sta-stack sta-gap--3">
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar
        label="Grace Hopper"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23f4e3d0'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%238a4b2a'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23e8b896'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%239a9a9a'/%3E%3C/svg%3E"
      >
        <sta-badge slot="badge" dot variant="success" label="Online"></sta-badge>
      </sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Grace Hopper</span>
        <span class="sta-fg--subtle sta-text--sm">Lamps are fixed</span>
      </div>
    </li>
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar label="Night watch" initials="NW" shape="square">
        <sta-badge slot="badge" dot variant="warning" label="Away"></sta-badge>
      </sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Night watch</span>
        <span class="sta-fg--subtle sta-text--sm">Gate code changed</span>
      </div>
    </li>
    <li class="sta-cluster sta-gap--3 sta-align--center">
      <sta-avatar label="Bo Li">
        <sta-badge slot="badge" variant="danger" solid count="2" label="2 unread"></sta-badge>
      </sta-avatar>
      <div class="sta-stack sta-gap--1" style="flex: 1">
        <span>Bo Li</span>
        <span class="sta-fg--subtle sta-text--sm">See you Friday</span>
      </div>
    </li>
  </ul>
</section>
```

A count covers part of a small avatar: keep counts to avatars of 40px or more, and dots for smaller
ones.

### Your own icon

The `icon` slot shows your own icon in place of initials from `label`, or of the built-in person
icon: a robot for a bot account, a building for a company. `label` still names the avatar, and
`initials`, if you set it, wins over the icon. Hide the icon from screen readers.

```html
<!-- example: your-own-icon -->
<sta-avatar label="Build bot">
  <svg
    slot="icon"
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linejoin="round"
  >
    <rect x="3" y="5" width="10" height="8" rx="2" />
    <path d="M8 2.5V5M6 9h.01M10 9h.01" />
  </svg>
</sta-avatar>
```

### When the photo fails

If the photo can't load, the initials stay and the broken image is never drawn. With no `label`
or `initials`, a person icon is shown instead.

```html
<!-- example: when-the-photo-fails -->
<p class="sta-cluster">
  <sta-avatar label="Ana Silva" src="https://example.invalid/ana.jpg"></sta-avatar>
  <sta-avatar src="https://example.invalid/unknown.jpg"></sta-avatar>
</p>
```

### Decorative, next to a name

When the name is written beside the avatar, leave `label` off, so the name isn't read twice. Set
`initials` if you still want letters.

```html
<!-- example: decorative-next-to-a-name -->
<article
  class="sta-stack sta-gap--3 sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <strong>Harbour notice</strong>
  <div class="sta-cluster sta-gap--2 sta-align--center">
    <sta-avatar
      initials="AS"
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23cfe5da'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%231f6f52'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23c68863'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%233b2a20'/%3E%3C/svg%3E"
    ></sta-avatar>
    <span>Ana Silva</span>
    <span class="sta-fg--subtle sta-text--sm">· 3 December</span>
  </div>
  <p>The fuel dock closes at 16:00 on Sunday for maintenance.</p>
</article>
```

### In a link or a button

Wrap the avatar to make it do something. The avatar's `label` becomes part of the control's name,
so write it to read well there ("Account: Ana Silva"). Inside a [Button](/components/button/), set
`--sta-avatar-size: 1.5em` so the button keeps its height at every size.

```html
<!-- example: in-a-link-or-a-button -->
<header
  class="sta-split sta-align--center sta-border sta-rounded--md sta-width--full"
  style="padding: 0.75rem 1rem"
>
  <strong>Harbourline</strong>
  <div class="sta-cluster sta-gap--2 sta-align--center">
    <a href="#profile" class="sta-rounded--full">
      <sta-avatar
        label="Profile: Ana Silva"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23cfe5da'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%231f6f52'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23c68863'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%233b2a20'/%3E%3C/svg%3E"
      ></sta-avatar>
    </a>
    <sta-button size="s">
      <sta-avatar
        style="--sta-avatar-size: 1.5em"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23dbe3f4'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%233451a1'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23f1c9a5'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%231d1d1f'/%3E%3C/svg%3E"
      ></sta-avatar>
      Kai
    </sta-button>
    <sta-button>
      <sta-avatar
        slot="start"
        label="Account: Ana Silva"
        style="--sta-avatar-size: 1.5em"
      ></sta-avatar>
    </sta-button>
  </div>
</header>
```

In the second button the name is written out, so the avatar is decorative. The link draws its
focus ring around the avatar; give it a full radius (`sta-rounded--full`) so the ring follows the
circle.

### Following the load

The avatar fires `load` and `error` when its photo loads or fails, like a native `<img>` (they
don't bubble). `status` is `empty`, `loading`, `loaded`, or `error`, and the same names are
custom states for CSS (`sta-avatar:state(error)`).

```html
<!-- example: following-the-load -->
<sta-avatar id="watched" label="Bo Li"></sta-avatar>
<sta-button id="load-photo">Load the photo</sta-button>
<sta-button id="break-photo">Load a broken photo</sta-button>
<p id="load-status" role="status">Status: empty</p>
<script>
  const avatar = document.querySelector('#watched');
  const status = document.querySelector('#load-status');
  const show = () => (status.textContent = `Status: ${avatar.status}`);
  avatar.addEventListener('load', show);
  avatar.addEventListener('error', show);
  document.querySelector('#load-photo').addEventListener('click', async () => {
    avatar.src =
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23dbe3f4'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%233451a1'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23f1c9a5'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%231d1d1f'/%3E%3C/svg%3E";
    await avatar.updateComplete;
    show();
  });
  document.querySelector('#break-photo').addEventListener('click', async () => {
    avatar.src = 'https://example.invalid/bo.jpg';
    await avatar.updateComplete;
    show();
  });
</script>
```

### A group of people

There's no group element: a row of avatars is a list, and an overlap is a few lines of CSS. Name
each person, end with a "+3" avatar for the rest, and draw a ring in the page color so the
overlapping circles stay apart.

```html
<!-- example: a-group-of-people -->
<style>
  .people {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .people li + li {
    margin-inline-start: calc(-1 * var(--sta-space-2));
  }
  .people sta-avatar {
    --sta-avatar-border-color: var(--sta-color-surface);
    --sta-avatar-border-width: 2px;
  }
</style>
<section
  class="sta-cluster sta-gap--3 sta-align--center sta-border sta-rounded--md sta-width--full"
  style="padding: 1rem 1.25rem"
>
  <ul class="people" role="list" aria-label="Crew aboard">
    <li>
      <sta-avatar
        label="Ada Moreno"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23cfe5da'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%231f6f52'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23c68863'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%233b2a20'/%3E%3C/svg%3E"
      ></sta-avatar>
    </li>
    <li>
      <sta-avatar
        label="Kai Tanaka"
        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23dbe3f4'/%3E%3Cpath d='M12 80c0-17 12-26 28-26s28 9 28 26z' fill='%233451a1'/%3E%3Ccircle cx='40' cy='34' r='15' fill='%23f1c9a5'/%3E%3Cpath d='M24 32c0-11 7-17 16-17s16 6 16 17c-5-6-11-8-16-8s-11 2-16 8z' fill='%231d1d1f'/%3E%3C/svg%3E"
      ></sta-avatar>
    </li>
    <li><sta-avatar label="Sam Rivera"></sta-avatar></li>
    <li><sta-avatar label="3 more people" initials="+3"></sta-avatar></li>
  </ul>
  <div class="sta-stack sta-gap--1">
    <strong>Sea Otter · 6 aboard</strong>
    <span class="sta-fg--subtle sta-text--sm">Leaving 06:00 Saturday</span>
  </div>
</section>
```

### Languages

Initials are upper-cased for the avatar's language (Turkish "i" becomes "İ").

```html
<!-- example: languages-and-right-to-left -->
<p class="sta-cluster">
  <sta-avatar lang="tr" label="ilkay ışık"></sta-avatar>
  <sta-avatar lang="zh" label="李小龙"></sta-avatar>
  <span dir="rtl" lang="ar">
    <sta-avatar label="ليلى حسن">
      <sta-badge slot="badge" dot variant="success" label="متصلة"></sta-badge>
    </sta-avatar>
  </span>
</p>
```

### Theming with tokens

To give each person a color, set `--sta-avatar-bg` and `--sta-avatar-fg` per avatar, and
check that the initials keep 4.5:1 against the fill.

```html
<!-- example: theming-with-tokens -->
<style>
  .avatar-green {
    --sta-avatar-bg: var(--sta-color-success-bg);
    --sta-avatar-fg: var(--sta-color-success-fg);
  }
  .avatar-blue {
    --sta-avatar-bg: var(--sta-color-info-bg);
    --sta-avatar-fg: var(--sta-color-info-fg);
  }
</style>
<p class="sta-cluster">
  <sta-avatar class="avatar-green" label="Ana Silva"></sta-avatar>
  <sta-avatar class="avatar-blue" label="Bo Li"></sta-avatar>
</p>
```

## Keyboard

None. An avatar isn't a Tab stop and handles no keys. Inside a link or button, that control's
keys apply.

## API

The Custom Elements Manifest (`custom-elements.json`, from `npm run docs:manifest`) is the
complete reference. Summary:

| Property         | Attribute        | Type                   | Default    | Description                                                                    |
| ---------------- | ---------------- | ---------------------- | ---------- | ------------------------------------------------------------------------------ |
| `label`          | `label`          | `string`               | none       | The name, read once in every state. None or empty: decorative.                 |
| `src`            | `src`            | `string`               | none       | Photo URL. Reflects.                                                           |
| `srcset`         | `srcset`         | `string`               | none       | Density candidates (`1x`, `2x`). Reflects.                                     |
| `loading`        | `loading`        | `'eager' \| 'lazy'`    | `'eager'`  | As native `img.loading`. Reflects.                                             |
| `referrerPolicy` | `referrerpolicy` | `ReferrerPolicy`       | none       | As native `img.referrerPolicy`. Reflects.                                      |
| `initials`       | `initials`       | `string`               | none       | Fallback text, shown as given. None: from `label`.                             |
| `shape`          | `shape`          | `'circle' \| 'square'` | `'circle'` | Circle or rounded square. Reflects.                                            |
| `status`         | none             | read-only              |            | `'empty' \| 'loading' \| 'loaded' \| 'error'`; read it after `updateComplete`. |

Events: `load` and `error` (`Event`, not bubbling, as native). Slots: `icon` (replaces initials from
`label` and the person icon), `badge` (one `sta-badge`). Parts: `base`, `image`, `initials`, `icon`, `badge`. Custom
states: `:state(empty)`, `:state(loading)`, `:state(loaded)`, `:state(error)`.

## Accessibility notes

- **One name in every state:** `label` names the avatar as an image whether the photo has loaded,
  failed, or is loading. The photo, initials, and icon inside are never read on their own, so
  nothing is read twice and a broken photo never reads its file name.
- **Decorative when the name is beside it:** leave `label` off and the avatar is hidden from
  screen readers.
- **In a control, the avatar names it:** a link holding only an avatar is named by its `label`
  ("Profile: Ana Silva"); a button with a written name and a decorative avatar reads only the
  written name.
- **Badges are read after the name** ("Ana Silva, Online"). Give every dot a `label`, so the
  meaning isn't color alone.
- **Contrast:** initials are at least 12.02:1 against the fill, in both themes. A presence dot is
  at least 4.58:1 against the fill and 5.48:1 against the page.
- **Forced colors:** the fill becomes the window color with a visible edge; photos keep their
  colors.
- **Motion:** the photo's fade-in is instant with reduced motion.

## Known limits

- **The photo isn't in `document.images`,** and it's drawn in the avatar's shadow root. Use a
  native `<img>` with the frame utilities if a script or crawler needs a real image element.
- **No `sizes`, `crossorigin`, or `decoding`;** avatars are a fixed size, so density `srcset` is
  enough.
- **Before the script loads,** nothing shows. Reserve the space so the page doesn't shift:
  `sta-avatar:not(:defined) { display: inline-block; inline-size: var(--sta-avatar-size, 2.5rem); aspect-ratio: 1; }`
- **No group element:** a row of avatars is a list with the recipe above.
- **A slotted icon must be hidden** (`aria-hidden="true"`): a decorative avatar can't hide slotted
  content for you in every browser.

## Do and don't

- **Do** give `label` the person's or team's name, and leave it off when the name is written beside
  the avatar.
- **Do** write a link's or icon button's avatar `label` to read as the control's name.
- **Do** set `--sta-avatar-size: 1.5em` for an avatar inside a button.
- **Don't** make the avatar itself pressable with a click listener: wrap it in a link or button.
- **Don't** use color to tell people apart without their names or initials.
- **Don't** put a count on an avatar smaller than 40px.
