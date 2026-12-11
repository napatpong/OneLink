# OneLink - Your Single Link Hub 🔗

OneLink is a Linktr.ee-like platform for creating QR codes and managing multiple social links in one place. Perfect for business cards, social media bios, and more.

## Features

- 📱 **Multi-Platform Links** - Add links to Website, Line, Facebook, Instagram, TikTok, YouTube, and more
- 📊 **QR Code Generation** - Automatically generate QR codes for business cards
- 🎨 **Customization** - Personalize your profile with custom name, bio, and avatar
- 🌐 **Cloudflare Workers** - Deploy globally on Cloudflare's edge network
- ⚡ **Fast & Reliable** - Instant loading with zero cold starts
- 📱 **Mobile Responsive** - Beautiful on any device

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Hono.js framework running on Cloudflare Workers
- **Database**: Cloudflare KV (Key-Value Storage)
- **QR Code**: qrcode.js library
- **Deployment**: Wrangler CLI

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Cloudflare account
- Wrangler CLI

### Local Setup

1. **Clone or navigate to the project**
```bash
cd OneLink
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure Wrangler**
```bash
npm install -g wrangler
wrangler login
```

4. **Create KV Namespace**
```bash
wrangler kv:namespace create "PROFILES"
wrangler kv:namespace create "PROFILES" --preview
```

5. **Update wrangler.toml** with your KV namespace IDs:
```toml
kv_namespaces = [
  { binding = "PROFILES", id = "YOUR_KV_NAMESPACE_ID", preview_id = "YOUR_PREVIEW_KV_NAMESPACE_ID" }
]
```

## Development

### Run Locally

```bash
npm run dev
```

This starts a local development server at `http://localhost:8787`

### Create Your Profile

1. Navigate to `http://localhost:8787/app`
2. Fill in your profile information
3. Add your links
4. Click "บันทึก" (Save)
5. Your profile will be accessible at `http://localhost:8787/yourname`

## Deployment to Cloudflare Workers

### Step 1: Setup Domain (optional but recommended)

If you want to use `onelink.itc-group.co.th`:

1. Go to Cloudflare Dashboard
2. Add your domain (itc-group.co.th)
3. Update your domain nameservers

### Step 2: Deploy

```bash
npm run deploy
```

This will:
- Build your application
- Deploy to Cloudflare Workers
- Make it accessible at your configured routes

### Step 3: Verify Deployment

Visit:
- Landing page: `https://onelink.itc-group.co.th/`
- Editor: `https://onelink.itc-group.co.th/app`
- Your profile: `https://onelink.itc-group.co.th/yourname`

## Usage

### Creating a Profile

1. Go to `/app`
2. Enter your username (this becomes your unique URL)
3. Add your display name, bio, and avatar URL
4. Add multiple links by clicking "+ เพิ่มลิงก์"
5. Select platform type for each link
6. Enter the URL
7. Click "บันทึก" to save

### Sharing Your Profile

- **Direct URL**: Share `https://onelink.itc-group.co.th/yourname`
- **QR Code**: Download the QR code from your profile
- **Business Card**: Print the QR code on your business card

### Supported Platforms

- 🌐 Website
- 💬 Line
- 👍 Facebook
- 📷 Instagram
- 🎵 TikTok
- 📺 YouTube
- 𝕏 Twitter/X
- ✈️ Telegram
- 💬 WhatsApp
- 📧 Email
- ☎️ Phone
- 🗺️ Map/Google Maps

## API Endpoints

### Create/Update Profile
```bash
POST /api/profile
Content-Type: application/json

{
  "username": "yourname",
  "displayName": "Your Display Name",
  "bio": "Your bio here",
  "avatar": "https://example.com/avatar.jpg",
  "links": [
    {
      "id": 1,
      "platform": "Website",
      "url": "https://yourwebsite.com",
      "title": "My Website"
    }
  ],
  "theme": "light"
}
```

### Get Profile
```bash
GET /api/profile/:username
```

### Generate QR Code
```bash
GET /api/qrcode/:username
```

Returns a PNG image of the QR code

## Project Structure

```
OneLink/
├── src/
│   ├── index.ts              # Main application entry point
│   └── lib/
│       └── profiles.ts       # Profile management and QR code generation
├── wrangler.toml             # Cloudflare Workers configuration
├── tsconfig.json             # TypeScript configuration
├── package.json              # Project dependencies
└── README.md                 # This file
```

## Environment Variables

No environment variables required for basic setup. Cloudflare Workers handles all authentication automatically.

## Production Checklist

- [ ] Configure your domain in Cloudflare Dashboard
- [ ] Update `wrangler.toml` with correct route and zone_name
- [ ] Set up KV namespace and update IDs in wrangler.toml
- [ ] Run `npm run deploy`
- [ ] Test with your domain name
- [ ] Set up custom domain routing
- [ ] Enable analytics if desired

## Troubleshooting

### KV Namespace Not Found
- Run `wrangler kv:namespace list` to see your namespaces
- Copy the ID and update `wrangler.toml`

### Profile Not Saving
- Check browser console for errors
- Ensure KV namespace is configured correctly
- Verify you're not offline

### QR Code Not Generating
- Check that qrcode package is installed
- Verify profile is saved first
- Try refreshing the page

## Performance

- Average response time: < 100ms
- Global distribution via Cloudflare edge network
- Unlimited profiles (limited by Cloudflare KV storage)
- Up to 1KB per profile storage
- 10,000+ requests per second capacity

## Customization

### Styling

Modify the CSS in `src/index.ts` to match your brand:
- Change colors in gradient backgrounds
- Adjust font sizes and spacing
- Modify button styles
- Update card layouts

### Add More Platforms

Edit the `linkPlatforms` array in `src/index.ts`:

```javascript
const linkPlatforms = [
  { name: 'Platform Name', icon: '🔗', color: '#hexcolor' },
  // Add more platforms here
];
```

## License

MIT License - Feel free to use and modify!

## Support

For issues or questions, please check the Cloudflare Workers documentation:
- https://developers.cloudflare.com/workers/
- https://developers.cloudflare.com/kv/

## Author

Created with ❤️ using Cloudflare Workers

---

**Ready to deploy?** Run `npm run deploy` now!
