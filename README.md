# 🪣 s3-website-visual

An animated, beginner-friendly interactive diagram explaining how to host a static website on **Amazon S3 using public-read ACLs** — with **ACLs enabled** and **NO bucket policy**.

**#Buildwithvinit**

## The story

Kishore is a shop owner who wants a public display window (the S3 website) so anyone walking by can see his catalogue without entering his home.

| Shop story | AWS |
|---|---|
| 🏪 Shop window | S3 bucket |
| 📦 Items on display | Objects (files) |
| 🖼️ Front display | `index.html` |
| 🚫 “Sorry, not found” sign | `error.html` |
| 🏷️ “Public may look” sticker on each item | ACL (`public-read`) |
| 🪟 Shutter | Block Public Access |
| 📍 Shop address | Website endpoint |
| 📋 Common rule board | Bucket policy — **not used here** |

## What the app does

- Left sidebar with 8 numbered step buttons (title + subtitle)
- Auto-play every 5 seconds, plus Play/Pause, Previous/Next and Reset
- Legend explaining the moving objects
- One large inline SVG diagram (`viewBox="0 0 1100 620"`)
- Caption card: Step Title, In Plain Words, Technical Explanation, Commands, Watch the Picture
- Clicking a step shows everything from previous steps; new components fade in with a glow
- Responsive: horizontal scrolling steps and SVG on mobile
- Dark navy stage with dot grid, light/dark toggle, accessible focus, `prefers-reduced-motion` support
- Pure HTML/CSS/JS, no dependencies, GitHub Pages ready

### Moving objects (SVG `animateMotion` + `mpath` on dashed paths)

- 📄 File = upload
- ✉️ Envelope = HTTP request
- 🏷️ Sticker = public-read ACL
- ✅ Green check = allowed (200)
- ❌ Red cross = blocked (403)
- 🔒 Lock = Block Public Access filtering
- 🔍 Magnifying glass = troubleshooting

## The 8 steps

1. **BUCKET AND FILES** — A globally unique bucket in `ap-south-1`, plus `index.html`, `error.html`, `style.css` and an image on Kishore's computer.
2. **ENABLE ACLs** — Permissions → Object Ownership → ACLs enabled → Bucket owner preferred.
3. **OPEN THE SHUTTER** — In Block Public Access, untick the two ACL settings and keep the two bucket policy settings ticked. Account-level or organization-level blocks can still override this.
4. **UPLOAD FILES** — S3 Console → Objects → Upload. Uploaded objects are private by default (403 Forbidden).
5. **STATIC WEBSITE HOSTING** — Properties → Static website hosting → Enable, index document `index.html`, error document `error.html`. Note the HTTP website endpoint.
6. **MAKE PUBLIC USING ACL** — Select all objects → Actions → Make public using ACL. New or re-uploaded files need `public-read` again. Do not make the bucket ACL public.
7. **COMMON ERRORS** — 403 Forbidden, 404 NoSuchKey, greyed-out “Make public using ACL”, `AccessControlListNotSupported`, `AccessDenied` while setting an ACL, CSS/image not loading, wrong file name or letter case, object URL instead of website endpoint, HTTPS not working — with a fix for each (see the table in the app).
8. **COMPLETE WORKFLOW** — Visitor's browser → Internet → S3 website endpoint → Block Public Access check → object ACL check → `index.html` returned.

## Commands (AWS CLI)

Replace `BUCKET-NAME` with your globally unique bucket name.

```bash
# 1. Create the bucket in ap-south-1
aws s3api create-bucket --bucket BUCKET-NAME --region ap-south-1 --create-bucket-configuration LocationConstraint=ap-south-1

# 2. Enable ACLs (Bucket owner preferred)
aws s3api put-bucket-ownership-controls --bucket BUCKET-NAME --ownership-controls "Rules=[{ObjectOwnership=BucketOwnerPreferred}]"

# 3. Open the shutter for ACLs only (keep policy blocks on)
aws s3api put-public-access-block --bucket BUCKET-NAME --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# 4 + 6. Upload the site and set public-read on every object
aws s3 cp ./site s3://BUCKET-NAME/ --recursive --acl public-read

# 5. Enable static website hosting
aws s3 website s3://BUCKET-NAME/ --index-document index.html --error-document error.html
```

Website URL:

```
http://BUCKET-NAME.s3-website.ap-south-1.amazonaws.com
```

## ⚠️ Safety note

AWS recommends keeping ACLs disabled for most use cases. This project uses them for learning. Upload only files meant to be public. The S3 website endpoint supports HTTP only; use CloudFront for HTTPS. Delete the bucket after practice to avoid charges.

## Run locally

No build step and no dependencies. Either open `index.html` in a browser, or serve the folder:

```bash
cd s3-website-visual
python3 -m http.server 8000
# open http://localhost:8000
```

Check the JavaScript syntax:

```bash
node --check js/app.js
```

## Publish on GitHub Pages

1. Create a GitHub repository (for example `s3-website-visual`) and push this folder's contents to the `main` branch.
2. In the repository, go to **Settings → Pages** and set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Save — your site goes live at `https://<username>.github.io/s3-website-visual/`.

The included `.nojekyll` file stops GitHub Pages from processing the site with Jekyll.

## Cleanup (delete the practice bucket)

```bash
# Empty the bucket, then delete it
aws s3 rm s3://BUCKET-NAME/ --recursive
aws s3api delete-bucket --bucket BUCKET-NAME --region ap-south-1
```

Or in the Console: select the bucket → **Empty** → then **Delete**.

## Project structure

```
s3-website-visual/
├── index.html      # Layout, sidebar, legend, inline SVG diagram, caption card
├── css/
│   └── style.css   # Dark navy stage, dot grid, themes, responsive layout
├── js/
│   └── app.js      # Step data, auto-play, navigation, theme toggle
├── .nojekyll       # GitHub Pages: skip Jekyll
├── LICENSE
└── README.md
```

## Customization

- **Steps and text:** edit the `steps` array at the top of `js/app.js` (title, subtitle, plain words, technical explanation, commands, watch-the-picture).
- **Diagram:** edit the SVG layers in `index.html`; each layer has `data-step="n"` and appears from that step onward. Moving objects use `<animateMotion>` with `<mpath>` pointing at the dashed paths in `<defs>`.
- **Colors:** change the CSS variables at the top of `css/style.css` (dark navy stage, blue AWS, teal S3 bucket, gold HTTP requests, green success, red errors). Font is Bricolage Grotesque with system fallbacks.
- **Auto-play speed:** change the `5000` ms interval in `js/app.js`.
- **Branding:** search for `#Buildwithvinit` in `index.html` and this README.

## License

MIT — see [LICENSE](LICENSE).
