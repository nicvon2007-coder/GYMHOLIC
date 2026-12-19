# I GYMHOLIC 2.0 — implementation plan

## Approach
Build a single-page premium fitness brand site with a React/Express/Drizzle foundation. The hero uses a sticky, scroll-scrubbed POV entry video: scroll progress maps to `HTMLVideoElement.currentTime`, with graceful fallback to a static generated gym photo when video cannot autoplay. Public sections cover brand, services, plans, student offers, gallery, hours, location, reviews, enquiry and QR menu. The admin route is protected by the existing Manus OAuth/admin middleware and will manage editable business data through the database.

## Design
Three possible movements: brutalist performance editorial (0.06); cinematic redline athletic club (0.07); industrial luxury training journal (0.05). Chosen: **cinematic redline athletic club**.

- **Core principles:** hard contrast, directional motion, honest utility, controlled intensity.
- **Color philosophy:** charcoal and warm off-white create a serious training room; one electric red accent owns the brand and signals action without turning the site into a template.
- **Layout paradigm:** editorial, asymmetrical sections with oversized type, split media panels, and a horizontal plan rail instead of a centered card wall.
- **Signature elements:** red vertical rule, oversized condensed numerals, subtle blueprint grid and scanline texture.
- **Interaction:** scroll feels like entering the facility; hover states expose useful detail; forms are short and direct.
- **Animation:** only purposeful reveal, progress, marquee and video scrubbing; respect reduced motion.
- **Typography:** Space Grotesk for utility/UI, Anton for compressed display impact.
- **Brand essence:** a serious, welcoming training base for Santosh Nagar lifters; direct, disciplined, local.
- **Voice:** “Train with intent.” / “No theatre. Just the work.”
- **Wordmark:** stacked `I / GYMHOLIC / 2.0` lockup with a red slash.
- **Signature brand color:** electric red `#f04438`.

## Structure
- `client/src/pages/Home.tsx`: public experience and interactions.
- `client/src/pages/Admin.tsx`: protected dashboard shell for editable settings.
- `client/src/index.css`: brand system, responsive layout and motion.
- `client/public/media/`: generated video and photography.
- `drizzle/schema.ts`, `server/db.ts`, `server/routers.ts`: durable plans, offers, enquiries and feedback APIs.
- `public/manus-routes.json`: route manifest.
