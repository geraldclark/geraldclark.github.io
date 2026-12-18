# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary reader: someone hiring or vetting Gerald Clark for a role. They open the site to judge the depth of the work from the project writeups.

No secondary audience is confirmed.

## Product Purpose

gerald-clark.com is Gerald Clark’s portfolio. It holds the whole span of the work in one place, from the SugarCRM years through current Upsert plugins and writing, so a hiring reader can judge that depth.

Success means that reader can move through the span and tell how the work was done from the writeups.

## Positioning

One personal record of that span, under Gerald’s name. A LinkedIn profile and the Upsert plugin catalog each cover only part of it.

## Operating Context

The reader is considering Gerald for a role. They read project writeups on the public site and may follow a link to a product page, a repository, or an article. Inferred from the repo: the live site is https://gerald-clark.com, and the pages are the home screen, `/projects/`, and `/projects/[id]/`.

## Capabilities and Constraints

Inferred from the repo. The home screen has about, projects, skills, distinctions, and contact. A project entry has a description, years, company, status, tools, and outbound links. Contact on the site is GitHub and LinkedIn. There is no email address, application form, or on-site blog. Writing is a project entry that links out. Content lives in `src/data/portfolio.json`. The site is static Astro, published with GitHub Pages.

Confirmed constraints:

- Project facts, dates, names, companies, and links stay as written.
- It stays Gerald’s portfolio, not an Upsert sales site.
- Plugin pages keep sending people to upsertconsulting.com, GitHub, or the article.

## Brand Commitments

The site is Gerald Clark’s, in his name. He is CTO and co-founder at Upsert, in Pittsburgh. Those facts are inferred from `src/data/portfolio.json` and the page copy. The copy already in that file is the source of record for voice.

## Evidence on Hand

- `src/data/portfolio.json` for about, projects, skills, distinctions, and contact
- Project images under `public/img/`
- The published site at https://gerald-clark.com

There are no testimonials, case-study quotes, or a contact email in the repo. Do not add any.

## Product Principles

- A hiring reader judges depth from the project writeups.
- The whole span stays together, from the SugarCRM years through current Upsert plugins and writing.
- Facts, dates, names, companies, and links stay as written.
- It stays a personal portfolio, not an Upsert sales site.
- Outbound links to the product page, the source, or the article stay.

## Accessibility & Inclusion

None established.
