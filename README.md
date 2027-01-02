# Ashmit Prajapati | Developer Portfolio

A responsive portfolio built with HTML, CSS, and vanilla JavaScript. It presents my full-stack and computer vision projects, work experience, education, certifications, and CV.

## Live portfolio

[Visit the live portfolio](https://githubashmit.github.io/Portfolio/)

## Featured projects

| Project | What it does |
| --- | --- |
| [Gatherlane](https://github.com/githubashmit/Gatherlane-social-media-project) | Social media platform with profiles, a multimedia feed, and real-time messaging. |
| [Student Coursework Management Web](https://github.com/githubashmit/Mern-arproject) | MERN application for organizing coursework and tracking task progress. |
| [OpenCV Webcam Face Detection](https://github.com/githubashmit/opencv-webcam-face-detection) | Python desktop app that detects faces in a live webcam feed. |

## Run locally

Open [the portfolio entry point](Portfolio%202/index.html) in a browser, or run the following from the repository root and open [the local site](http://localhost:8000).

```sh
python -m http.server 8000 --directory "Portfolio 2"
```

No package installation or build step is required.

## Visual design

The opening scene combines an original AI-generated anime workspace illustration with CSS depth and a native WebGL particle field. Pointer parallax, card tilt, and scene animation support reduced-motion preferences. The scene can be paused and stops animating when it is outside the viewport.

Scene styles are in **Portfolio 2/css/world.css** and scene interactions are in **Portfolio 2/js/world.js**. The optimized background is **Portfolio 2/assets/images/developer-world.webp**. Project previews are stylized illustrations.

The full-screen opening sequence replays on every page load and refresh and automatically reveals the portfolio after about eight seconds. A transparent adaptation of the supplied cartoon boy rotates through 360 degrees as a two-sided image while a rocket flies into a large particle burst. A floating developer character continues rotating across portfolio sections, with a pause control. Skip and Escape open the portfolio immediately. Reduced-motion preferences disable the animation and open the portfolio after a brief identity display.

Raised block-letter styling highlights the intro name, hero name, and Projects heading. The character asset is **Portfolio 2/assets/images/developer-boy.webp**.

Intro integration is in **Portfolio 2/js/intro.js** and **Portfolio 2/css/intro.css**. A startup watchdog restores access if initialization fails. The portfolio also stays accessible when JavaScript is disabled.

Sections are presented as animated slides with wheel, swipe, keyboard, Previous/Next, and navigation controls. Longer slides keep internal scrolling for access to all content. Slide controls are in **Portfolio 2/js/slides.js** and **Portfolio 2/css/slides.css**. The intro includes an original AI-generated cartoon lion in a frame-animated roar with changing jaw, head, and mane poses. Reduced-motion visitors receive a still version.

## Storybook features

The Book view control adds optional book framing to the existing portfolio. Section transitions use page-turn effects with chapter tabs, staggered heading words, and a butterfly. The featured-project dialog supports Previous/Next buttons and arrow keys. Contact opens the existing validated form as a letter and can copy the email address. Optional wind and paper sound effects start only when the visitor enables sound.

These enhancements live in **Portfolio 2/js/story.js** and **Portfolio 2/css/story.css**. The butterfly artwork comes from the asset URL in the supplied Once Upon a Design reference and is stored locally at **Portfolio 2/assets/images/story-butterfly.webp**. Project links and contact details continue to use Ashmit's actual portfolio data.

## Gallery presentation

Gallery view adds framed project illustrations, warm lighting, subtle dust, a desktop project rail, and a pointer ring. Large preview expands the existing project illustration in its dialog. The contact section can replay the cinematic. The intro loading status counts its resolved images, and reduced effects are selected automatically for touch devices and reduced-motion preferences.

This adaptation uses the existing portfolio content. The gallery code is in **Portfolio 2/js/gallery.js** and **Portfolio 2/css/gallery.css**. Standard, Book, and Gallery view preferences are saved locally.

## Maintain the site

| Path | What to update |
| --- | --- |
| [Portfolio 2/index.html](Portfolio%202/index.html) | Projects, experience, education, credentials, and links. |
| [Portfolio 2/css/style.css](Portfolio%202/css/style.css) | Theme, layout, and responsive styles. |
| [Portfolio 2/js/script.js](Portfolio%202/js/script.js) | Project details, navigation, theme, and contact settings. |
| [Portfolio 2/assets/resume.pdf](Portfolio%202/assets/resume.pdf) | Replace this PDF to update the CV preview and download together. |

When adding a featured project, add its card to the HTML and a matching entry in the project details object in JavaScript. Use public links for credentials and remove private identifiers from any academic documents before publishing.

The contact form opens an email draft by default. To enable direct delivery, set the contact endpoint in the JavaScript file to your Formspree form URL.

## Deploy

The GitHub Actions Pages workflow publishes the contents of **Portfolio 2** on pushes to **main**. In the repository's **Settings → Pages**, set the source to **GitHub Actions**. For Netlify, use **Portfolio 2** as the publish directory and leave the build command empty.
