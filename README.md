# Markora

A Markdown editor with a live preview that runs in your browser. No account and no backend.

![Markora](public/preview.png)

## Features

- Live preview with sanitized HTML
- Syntax highlighting in the editor and in preview code blocks
- Headings, emphasis, links, images, lists, task lists, quotes, code and tables
- Formatting toolbar and keyboard shortcuts
- Open `.md`, `.markdown`, `.mdown` and `.txt` files up to 2 MB
- Save as Markdown or export a standalone HTML page
- Draft autosave in your browser
- Responsive layout with keyboard-visible focus

## Getting started

You need Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/shako-codes/markora.git
cd markora
npm ci
npm run dev
```

Then open the address shown in your terminal.

## Scripts

| Command                | What it does                       |
| ---------------------- | ---------------------------------- |
| `npm run dev`          | Starts the development server      |
| `npm test`             | Runs the automated tests           |
| `npm run build`        | Builds the app into `dist/`        |
| `npm run preview`      | Serves the production build        |
| `npm run make-preview` | Generates the social preview image |

## Shortcuts

On Windows and Linux, use Ctrl in place of Cmd and Alt in place of Option.

| Action                  | Shortcut          |
| ----------------------- | ----------------- |
| Bold, italic            | Cmd B, Cmd I      |
| Link, inline code       | Cmd K, Cmd E      |
| Strikethrough           | Cmd Shift X       |
| Headings 1 to 3         | Cmd Option 1 to 3 |
| Numbers, bullets, tasks | Cmd Shift 7, 8, 9 |
| Quote                   | Cmd Shift .       |
| Open, save              | Cmd O, Cmd S      |
| Export HTML             | Cmd Shift S       |

## Privacy

Your draft stays in your browser's local storage. Images linked from other websites are loaded from those sites.

## Built with

Vite, CodeMirror, marked, DOMPurify, highlight.js and Vitest.

## Author

Created by [Shalva Khukhashvili](https://shako.ge).

## License

[MIT](LICENSE)
