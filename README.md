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

The full-screen opening sequence runs once per browser session. Enter and Skip are available immediately, Escape skips the scene, and reduced-motion preferences show the identity without camera movement. The seven-second reveal uses the existing illustration with animated CSS 3D layers, fog, and lights. Visitors enter the portfolio using either control.

Intro integration is in **Portfolio 2/js/intro.js** and **Portfolio 2/css/intro.css**. A startup watchdog restores access if initialization fails. The portfolio also stays accessible when JavaScript is disabled.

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
