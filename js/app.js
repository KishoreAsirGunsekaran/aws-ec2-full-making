"use strict";

const steps = [
  {
    title: "BUCKET AND FILES",
    subtitle: "Shop window + catalogue items",
    plain: "Kishore wants a public display window so anyone walking by can see his catalogue without entering his home. First he needs the shop window (the bucket) and the items to display (his website files).",
    tech: "Create a globally unique S3 bucket in ap-south-1 (Mumbai). Bucket names are unique across all of AWS. On Kishore's computer are index.html (front display), error.html (“Sorry, not found” sign), style.css and an image.",
    commands: "aws s3api create-bucket --bucket BUCKET-NAME --region ap-south-1 --create-bucket-configuration LocationConstraint=ap-south-1",
    watch: "Left: Kishore's computer with the four files. Centre: the teal bucket shop window in ap-south-1, with the four objects inside."
  },
  {
    title: "ENABLE ACLs",
    subtitle: "Permissions → Object Ownership",
    plain: "Before Kishore can put a “Public may look” sticker on each item, the shop must allow stickers at all. New buckets have stickers switched off by default.",
    tech: "S3 Console → bucket → Permissions → Object Ownership → Edit → ACLs enabled → Bucket owner preferred → Save. This lets object ACLs (like public-read) work again. No bucket policy is used in this project.",
    commands: "aws s3api put-bucket-ownership-controls --bucket BUCKET-NAME --ownership-controls \"Rules=[{ObjectOwnership=BucketOwnerPreferred}]\"",
    watch: "Top-right panel: Object Ownership with ACLs enabled and Bucket owner preferred selected."
  },
  {
    title: "OPEN THE SHUTTER",
    subtitle: "Block Public Access — ACL settings off",
    plain: "The shutter (Block Public Access) would hide every sticker. Kishore opens only the part of the shutter that blocks stickers, and leaves the rule-board part closed.",
    tech: "Permissions → Block public access → Edit. Untick the two ACL settings (Block public ACLs, Ignore public ACLs) and keep the two bucket-policy settings ticked (Block public bucket policies, Restrict public buckets). Note: account-level or organization-level Block Public Access can still override this bucket setting.",
    commands: "aws s3api put-public-access-block --bucket BUCKET-NAME --public-access-block-configuration \"BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=true,RestrictPublicBuckets=true\"",
    watch: "Right panel: the shutter settings — two ACL boxes unticked, two policy boxes ticked. The lock shows Block Public Access filtering."
  },
  {
    title: "UPLOAD FILES",
    subtitle: "Objects → Upload (private by default)",
    plain: "Kishore puts his catalogue items into the shop window. But items start with no sticker, so passers-by still cannot see them.",
    tech: "S3 Console → bucket → Objects → Upload → add index.html, error.html, style.css and the image → Upload. Uploaded objects are private by default, so opening one publicly returns 403 Forbidden until its ACL is changed.",
    commands: "# Console: Objects → Upload\n# CLI equivalent (this also sets the ACL, see Step 6):\naws s3 cp ./site s3://BUCKET-NAME/ --recursive --acl public-read",
    watch: "The file flies along the dashed path from the computer into the bucket. The red 403 badge shows the objects are still private."
  },
  {
    title: "STATIC WEBSITE HOSTING",
    subtitle: "Enable hosting, get the shop address",
    plain: "Now Kishore gives his shop window an address and says which item is the front display and which sign to show when something is missing.",
    tech: "Properties → Static website hosting → Edit → Enable → Index document: index.html → Error document: error.html → Save. S3 gives an HTTP website endpoint — the shop address. Use this endpoint, not the object URL.",
    commands: "aws s3 website s3://BUCKET-NAME/ --index-document index.html --error-document error.html\n\nWebsite URL: http://BUCKET-NAME.s3-website.ap-south-1.amazonaws.com",
    watch: "Bottom-left panel: hosting enabled with index/error documents and the HTTP website endpoint."
  },
  {
    title: "MAKE PUBLIC USING ACL",
    subtitle: "“Public may look” sticker on each object",
    plain: "Finally, Kishore puts a “Public may look” sticker on every item in the window. Now anyone walking by can see the catalogue.",
    tech: "Objects → select all objects → Actions → Make public using ACL → Make public. This sets the public-read ACL on each object. Do not make the bucket ACL public. Important: new or re-uploaded files are private again and need public-read applied again.",
    commands: "aws s3 cp ./site s3://BUCKET-NAME/ --recursive --acl public-read",
    watch: "Stickers fly onto each object in the bucket. The green panel shows Actions → Make public using ACL."
  },
  {
    title: "COMMON ERRORS",
    subtitle: "Troubleshooting with the magnifying glass",
    plain: "If visitors cannot see the catalogue, check the shutter, the stickers, the file names and the address — in that order.",
    tech: "Most failures come from Block Public Access, missing public-read ACLs, ACLs still disabled, wrong file names/case, or using the wrong URL. The table below gives a fix for each error.",
    commands: "# Re-apply public-read to everything after a fix:\naws s3 cp ./site s3://BUCKET-NAME/ --recursive --acl public-read",
    watch: "Bottom strip lists the common errors; the magnifying glass travels across it.",
    extra: `<table>
      <thead><tr><th>Error</th><th>Why it happens</th><th>Fix</th></tr></thead>
      <tbody>
        <tr><td>403 Forbidden</td><td>Object is private, or Block Public Access blocks the ACL.</td><td>Make the object public using ACL; untick the two ACL Block Public Access settings.</td></tr>
        <tr><td>404 NoSuchKey</td><td>The requested file does not exist in the bucket.</td><td>Upload the file; check the key/path exactly.</td></tr>
        <tr><td>Greyed-out “Make public using ACL”</td><td>ACLs are disabled (Bucket owner enforced), or Block Public Access blocks ACLs.</td><td>Enable ACLs in Object Ownership; untick the two ACL Block Public Access settings.</td></tr>
        <tr><td>AccessControlListNotSupported</td><td>Trying to set an ACL while Object Ownership is Bucket owner enforced.</td><td>Set Object Ownership to ACLs enabled → Bucket owner preferred, then retry.</td></tr>
        <tr><td>AccessDenied while setting an ACL</td><td>Block Public Access (bucket, account or organization level) or missing IAM permission.</td><td>Check bucket + account-level Block Public Access; confirm s3:PutObjectAcl permission.</td></tr>
        <tr><td>CSS or image not loading</td><td>style.css / image is still private, or the path in HTML is wrong.</td><td>Make every object public, not only index.html; fix relative paths.</td></tr>
        <tr><td>Wrong file name or letter case</td><td>S3 keys are case-sensitive: Index.html ≠ index.html.</td><td>Rename to exactly index.html / error.html (all lowercase).</td></tr>
        <tr><td>Object URL instead of website endpoint</td><td>Object URLs do not serve index/error documents like a website.</td><td>Use http://BUCKET-NAME.s3-website.ap-south-1.amazonaws.com</td></tr>
        <tr><td>HTTPS not working</td><td>The S3 website endpoint supports HTTP only.</td><td>Put CloudFront in front of the bucket for HTTPS and a custom domain.</td></tr>
      </tbody>
    </table>`
  },
  {
    title: "COMPLETE WORKFLOW",
    subtitle: "Visitor → endpoint → checks → index.html",
    plain: "A visitor walks by, reads the shop address, the shutter and sticker checks pass, and the front display (index.html) is shown.",
    tech: "Visitor's browser → Internet → S3 website endpoint → Block Public Access check → object ACL check (public-read) → index.html returned with 200 OK. No bucket policy is involved at any point.",
    commands: "Website URL: http://BUCKET-NAME.s3-website.ap-south-1.amazonaws.com",
    watch: "Top flow: the envelope (HTTP request) travels from the visitor through the Internet to the endpoint, and the green check confirms 200 OK."
  }
];

let current = 0;
let playing = true;
let timer = null;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const stepList = document.getElementById("stepList");
const layers = Array.from(document.querySelectorAll(".layer"));

steps.forEach((step, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "step-btn";
  btn.innerHTML = `<span class="num">${i + 1}</span><span><strong>${step.title}</strong><small>${step.subtitle}</small></span>`;
  btn.addEventListener("click", () => { goTo(i); restartTimer(); });
  stepList.appendChild(btn);
});
const stepButtons = Array.from(stepList.children);

function render() {
  const step = steps[current];
  document.getElementById("stepCount").textContent = `Step ${current + 1} of ${steps.length}`;
  document.getElementById("capTitle").textContent = `${current + 1}. ${step.title}`;
  document.getElementById("capPlain").textContent = step.plain;
  document.getElementById("capTech").textContent = step.tech;
  document.getElementById("capWatch").textContent = step.watch;
  document.getElementById("capCommands").textContent = step.commands;
  document.getElementById("capExtra").innerHTML = step.extra || "";

  layers.forEach((layer) => {
    const n = Number(layer.dataset.step);
    layer.classList.toggle("visible", n <= current + 1);
    layer.classList.toggle("current", n === current + 1);
  });
  stepButtons.forEach((btn, i) => {
    btn.classList.toggle("active", i === current);
    btn.classList.toggle("done", i < current);
    if (i === current) btn.setAttribute("aria-current", "step");
    else btn.removeAttribute("aria-current");
  });
  document.getElementById("prevBtn").disabled = current === 0;
  document.getElementById("nextBtn").disabled = current === steps.length - 1;
}

function goTo(i) {
  current = Math.max(0, Math.min(steps.length - 1, i));
  render();
}

function restartTimer() {
  if (timer) clearInterval(timer);
  timer = null;
  if (playing && !reducedMotion) {
    timer = setInterval(() => {
      current = current >= steps.length - 1 ? 0 : current + 1;
      render();
    }, 5000);
  }
}

const playBtn = document.getElementById("playBtn");
function setPlaying(value) {
  playing = value;
  playBtn.textContent = playing ? "⏸ Pause" : "▶ Play";
  restartTimer();
}
playBtn.addEventListener("click", () => setPlaying(!playing));
document.getElementById("prevBtn").addEventListener("click", () => { goTo(current - 1); restartTimer(); });
document.getElementById("nextBtn").addEventListener("click", () => { goTo(current + 1); restartTimer(); });
document.getElementById("resetBtn").addEventListener("click", () => { goTo(0); restartTimer(); });

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") { goTo(current + 1); restartTimer(); }
  if (event.key === "ArrowLeft") { goTo(current - 1); restartTimer(); }
});

const themeToggle = document.getElementById("themeToggle");
themeToggle.addEventListener("click", () => {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  themeToggle.textContent = next === "dark" ? "☀️ Light" : "🌙 Dark";
});

if (reducedMotion) setPlaying(false);
render();
restartTimer();
