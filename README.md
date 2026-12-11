# N is for Neighbor

Prototype site for *N is for Neighbor: The ABCs of Homelessness*, a picture book for ages 4 to 7 by Kevin F. Adler and Morgan J. Lopes, illustrated by Agus Nugraha.

Built the same way as Voyages of Valor: a Jekyll site that GitHub Pages can build on every push to `main`. No theme and no JavaScript framework. One small script handles the menu, the Peek inside carousel, the sign-up forms and the hero's scroll movement.

```
_config.yml                    launch phase, price, checkout link, contact email, sign-up form
_data/letters.yml              all 26 letters; the ones marked sample: true appear in Peek inside
_data/praise.yml               quotes for Early praise; placeholder entries show only while prototype: true
index.html                     home page
pre-order.html                 /pre-order/
parents-and-teachers.html      /parents-and-teachers/ (the letter to parents and discussion guide)
_layouts/default.html          <head>, header, footer
_includes/                     header, footer, CTA buttons, pre-order options, sign-up band, Book structured data
assets/css/styles.css          design tokens at the top in :root; light only, whatever the visitor's theme
assets/fonts/                  self-hosted Literata and Figtree (SIL Open Font License)
assets/img/                    WebP images in several widths; spreads/ holds the Peek inside pages; og/ holds social images
```

## Run it locally

```bash
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000/. The `Gemfile` pins the same Jekyll and plugin versions GitHub Pages uses.

## Launch phases

The plan is two launches: an announcement that collects email sign-ups, then pre-orders. One setting in `_config.yml` switches the whole site:

```yaml
phase: announce   # header and hero buttons say "Get launch updates"; pre-order buttons become "Notify me"
phase: preorder   # header and hero buttons say "Pre-order Now"
```

## Hero

`hero_style` in `_config.yml` picks the home page hero:

```yaml
hero_style: plate     # the framed A spread beside the title
hero_style: layered   # the full-width A spread in layers; the sky lags and the leaves come closer as the page scrolls
```

The layers in `assets/img/hero-layers/` were cut from the flattened proof page. Swap in layers exported from Agus's source files when they're available, keeping the same names and the 2:1 canvas. Visitors who turn on reduced motion get a still picture.

## Pre-orders

`price` and `currency` set the price shown on the site and in the structured data. Pre-order buttons use `checkout_url`. Leave it empty and they open a pre-filled email to `contact_email`. Paste in a Stripe Payment Link (or any checkout URL) to send buyers straight to payment:

```yaml
checkout_url: https://buy.stripe.com/...
```

Bulk and partner buttons always open an email to `contact_email`.

## Email sign-ups

Every page ends with a sign-up form that posts to the Formspree form in `subscribe_action`; sign-ups land in the Formspree dashboard. The script submits it in place and shows the result under the field; without JavaScript the browser posts straight to Formspree. `_gotcha` is Formspree's honeypot for bots. Clear `subscribe_action` and the form tells visitors it isn't connected and saves nothing.

## Before going public

- Set `prototype: false`. That removes the `noindex` tag, lets `robots.txt` allow crawlers and drops the footer note about placeholders.
- Replace `contact_email` with a real inbox.
- Fill `_data/praise.yml` with real quotes, each with the person's OK, and delete the placeholders.
- Confirm `price`, then add `checkout_url`.
- Export Agus's final cover to `assets/img/cover.webp` (800×800) and set `cover: /assets/img/cover.webp`. It then appears on the pre-order page and in the structured data.
- Re-export the sample spreads from the final print file. These came from the October 8 proof.

## Add or change a Peek inside spread

1. In `_data/letters.yml`, give the letter `sample: true`, a `scene` describing the illustration, and the page's `text`. Screen readers get both; phones also show `text` under the spread because the printed words are too small to read there.
2. Put the letter's two pages side by side and save three widths. In the proof, letter *n* (A = 0) is the illustration on page 4 + 2n and the words on page 5 + 2n:

   ```bash
   pdftoppm -r 48 -f 4 -l 5 -png book.pdf p
   magick p-04.png p-05.png +append spread.png
   for w in 640 1000 1600; do magick spread.png -resize ${w}x -quality 80 assets/img/spreads/a-$w.webp; done
   ```

Other images follow the same pattern: several widths, each listed in a `srcset` through `_includes/srcset.html`.

## SEO

- `jekyll-seo-tag` writes titles, descriptions, canonical URLs and Open Graph/Twitter tags from each page's front matter.
- `jekyll-sitemap` generates `sitemap.xml`; `robots.txt` points to it.
- The home and pre-order pages carry Book structured data with authors, illustrator, reading age and a pre-order offer.
- Page titles target what people search for: "picture book about homelessness" and "how to talk with kids about homelessness".

## Custom domain

The site is served at https://www.nisforneighbor.com. `CNAME` holds that hostname, and `url`/`baseurl` in `_config.yml` match it. DNS lives in Cloudflare, every record DNS only (grey cloud) so GitHub can issue the certificate:

- `www` CNAME to `morganjlopes.github.io`
- apex A records 185.199.108.153 to 185.199.111.153 and AAAA 2606:50c0:8000::153 to 8003::153

GitHub Pages redirects the apex to `www`. Turning on Cloudflare's proxy later needs SSL mode Full (strict), or requests loop.
