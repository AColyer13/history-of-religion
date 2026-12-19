# The history of religion

A Next.js skeleton for a survey of the history of religion and the religious landscape of the present. The site has a landing page, a shared layout, and placeholder routes. There is no finished narrative, data, or research logic. Each section is marked TODO so the owner can fill it in.

## Topic

Religion is older than written history, and it is still changing. This project is meant to hold a single survey of that span: how ritual and tradition took shape, how the traditions usually called world religions developed, how secularization and religious non-affiliation entered the picture, and what the landscape looks like now. Nothing in the app argues those points yet. The pages only reserve the structure.

## Planned sections

| Route | Section | What it is for |
| --- | --- | --- |
| `/` | Landing | Entry point and links into the outline |
| `/overview` | Overview | Definitions, questions, method, and limits |
| `/timeline` | Timeline | Prehistoric to modern eras, still undated |
| `/religions` | Major world religions | Empty slots for the major traditions, and a note that the category is incomplete |
| `/secularization` | Secularization and the nones | The secularization debate and people with no religious affiliation |
| `/today` | Where we are today | A present-day snapshot, not yet written |
| `/sources` | Sources | An empty shelf for texts, surveys, and data sets |

## Run locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

To check a production build:

```bash
npm run build
```
