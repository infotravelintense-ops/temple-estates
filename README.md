# Temple Estates — Web & Back Office

## Back Office Credentials
- **URL**: /admin/login
- **Email**: cesar@temple-estates.com
- **Password**: TempleAdmin2026!

## Database Structure
- **User** — Admin users for back office access
- **Property** — Property listings (name, slug, municipality, location, price, bedrooms, bathrooms, built area, plot size, description EN/ES, features, video URL, publication status, homepage featured, display order, hero order)
- **PropertyImage** — Images for each property (URL, S3 path, primary flag, display order, high-res flag)
- **FloorPlan** — Floor plans per property (URL, S3 path, label)
- **TeamMember** — Team profiles (name, role, email, photo URL, display order)
- **Enquiry** — Contact form submissions (name, email, telephone, message, status, timestamps)
- **HeroSlide** — Hero carousel configuration (image URL, video URL, property link, display order, active flag)

## Typography
The design uses:
- **Headings**: `Trajan Pro 3 Regular` (licensed) with `Cinzel` (Google Fonts) as fallback
- **Body/UI**: `Futura` (licensed) with `Jost` (Google Fonts) as fallback

To activate licensed fonts:
1. Obtain web font files (WOFF2) for Trajan Pro 3 and Futura
2. Place them in `/public/fonts/`
3. Add @font-face declarations in `globals.css` with `font-family: 'Trajan Pro 3'` and `font-family: 'Futura'`
4. Update CSS variables `--font-heading` and `--font-body` to prioritize the licensed fonts

The fallback fonts (Cinzel/Jost) are metrically close enough that the design will not shift.

## Palette (authorized)
- Alabaster: #F3F1EB
- Ink Blue: #182631
- Silver Stone: #B5B7B3
- Smoked Taupe: #756B60

## Pending Items

### Microcopy Pending Approval
- Form submit button: currently "Send" (EN) / "Enviar" (ES) — PENDING CLIENT APPROVAL

### Logo Derivative
- `Temple_Estates_Logo_TRANSPARENT_derived.png` is a derivative version with the blue background removed. It is used in the header overlay. PENDING FORMAL APPROVAL from the client.

### casatalaya.mp4 — Excluded from Hero
- This video is excluded from the hero carousel because a cushion visible in the footage shows the word "casavento", which is a third-party brand. The video is available in `/public/assets/videos/` for other uses where the branding is not prominently visible.

### Property Data Pending
The following fields are created in the database but currently EMPTY for all properties — the client will complete them through the back office:
- Price
- Bedrooms / Bathrooms
- Built Area / Plot Size
- Description (EN & ES)
- Features
- Floor Plans
- Video URL (per property)

### Legal Pages
Privacy Policy, Legal Notice, and Cookie Policy pages are created with navigation and structure, but the legal text body is marked as PENDING — to be provided by Temple Estates.

### Spanish Translations
The Spanish version (`/es/`) includes faithful translations of the institutional texts, marked internally as pending formal approval.

### Analytics & Search Console
The app is prepared for:
- **Google Analytics 4**: Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` environment variable
- **Google Search Console**: Verify via HTML tag or DNS record

No actual GA4 or Search Console accounts are connected — these belong to the client.

## i18n
- English (default): root routes (`/`, `/properties`, etc.)
- Spanish: `/es/` prefix (`/es/`, `/es/properties`, etc.)
- Language switcher in header

## Environment Variables
- `DATABASE_URL` — PostgreSQL connection
- `NEXTAUTH_SECRET` / `AUTH_SECRET` — Auth.js secrets
- `NEXTAUTH_URL` / `AUTH_URL` — App URL
- `AWS_BUCKET_NAME`, `AWS_FOLDER_PREFIX` — S3 storage
- `ABACUSAI_API_KEY`, `WEB_APP_ID` — Email notifications
- `NOTIF_ID_ENQUIRY_FORM_SUBMISSION` — Enquiry notification type
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — Google Analytics (optional)
- `NEXT_PUBLIC_SEARCH_CONSOLE_ID` — Search Console (optional)
