# OneLink Deployment Guide 🚀

Complete step-by-step guide to deploy OneLink to Cloudflare Workers with the domain `onelink.itc-group.co.th`

## Prerequisites

1. ✅ Cloudflare account (https://dash.cloudflare.com)
2. ✅ Domain registered and added to Cloudflare (itc-group.co.th)
3. ✅ Node.js 18+ installed
4. ✅ Wrangler CLI installed globally

## Installation Steps

### Step 1: Install Wrangler CLI

```bash
npm install -g @cloudflare/wrangler
```

Verify installation:
```bash
wrangler --version
```

### Step 2: Authenticate with Cloudflare

```bash
wrangler login
```

This will open your browser to authenticate. Click authorize and return to the terminal.

### Step 3: Set Up KV Namespace

Create a production KV namespace:
```bash
wrangler kv:namespace create "PROFILES"
```

Create a preview namespace:
```bash
wrangler kv:namespace create "PROFILES" --preview
```

The command will output something like:
```
Created namespace with id: xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Created preview namespace with id: yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy
```

### Step 4: Update wrangler.toml

Replace the namespace IDs in `wrangler.toml`:

```toml
name = "onelink"
main = "src/index.ts"
compatibility_date = "2024-11-01"

kv_namespaces = [
  { binding = "PROFILES", id = "PASTE_YOUR_ID_HERE", preview_id = "PASTE_YOUR_PREVIEW_ID_HERE" }
]

routes = [
  { pattern = "onelink.itc-group.co.th/*", zone_name = "itc-group.co.th" }
]

[env.production]
route = "onelink.itc-group.co.th/*"
zone_name = "itc-group.co.th"

[[analytics_engine_datasets]]
dataset = "analytics"
```

### Step 5: Install Dependencies

```bash
npm install
```

### Step 6: Test Locally

```bash
npm run dev
```

Visit `http://localhost:8787` in your browser. Test:
- Landing page
- Editor page (`/app`)
- Creating a profile
- Viewing your profile

### Step 7: Deploy to Cloudflare

```bash
npm run deploy
```

The command will:
1. Build your TypeScript code
2. Bundle the application
3. Upload to Cloudflare Workers
4. Deploy to your configured routes

Expected output:
```
✓ Uploaded onelink (12.34 KB)
✓ Deployed to onelink.itc-group.co.th
```

### Step 8: Verify Deployment

Test your deployed application:

1. **Landing Page**
   ```
   https://onelink.itc-group.co.th/
   ```

2. **Editor Page**
   ```
   https://onelink.itc-group.co.th/app
   ```

3. **Create a test profile**
   - Go to `/app`
   - Create a profile with username "test"
   - Add some links
   - Save and check if it works
   - View at `https://onelink.itc-group.co.th/test`

## Cloudflare Dashboard Configuration

### Add Custom Domain Routing (Optional)

If you want multiple subdomains:

1. Go to Cloudflare Dashboard
2. Select your domain (itc-group.co.th)
3. Navigate to Workers Routes
4. Add routes as needed

### View Worker Logs

```bash
wrangler tail
```

This shows real-time logs of your worker.

## DNS Configuration

Your DNS should already be configured if the domain is in Cloudflare. If not:

1. Go to Cloudflare Dashboard → Domain → DNS
2. Update nameservers at your registrar to Cloudflare's nameservers:
   - `ns1.cloudflare.com`
   - `ns2.cloudflare.com`

Wait 24-48 hours for DNS propagation.

## Post-Deployment Steps

### 1. Enable Caching (Optional but recommended)

In Cloudflare Dashboard:
1. Navigate to Caching → Cache Rules
2. Add rule: Cache static assets for 24 hours
3. Rule format: `(cf.cache_status eq "HIT")`

### 2. Set Up SSL/TLS

Already enabled by default! Cloudflare provides free SSL/TLS.

### 3. Enable Security Features

1. **DDoS Protection**: Already enabled
2. **Bot Management**: Available on paid plans
3. **WAF Rules**: Go to Security → WAF to configure

### 4. Monitor Performance

In Cloudflare Dashboard:
1. Analytics & Logs → Analytics
2. View:
   - Requests
   - Bandwidth
   - Cache efficiency
   - Errors

## Updating Your Application

After making changes:

```bash
# Test locally
npm run dev

# Deploy
npm run deploy
```

## Troubleshooting

### "KV namespace not found" Error

```bash
# List all namespaces
wrangler kv:namespace list

# Update wrangler.toml with correct IDs
```

### Domain Not Resolving

1. Check DNS status: `nslookup onelink.itc-group.co.th`
2. Verify domain is in Cloudflare account
3. Wait for DNS propagation (up to 48 hours)
4. Cloudflare status: https://www.cloudflarestatus.com

### CORS Issues

Already configured in `src/index.ts` with:
```typescript
app.use('*', cors());
```

### Storage Quota Exceeded

Cloudflare KV limits:
- Free plan: 100K read/write per day
- Paid plans: Higher limits

Check usage in Cloudflare Dashboard → KV.

## Commands Reference

```bash
# Development
npm run dev                    # Run locally

# Deployment
npm run build                  # Build only
npm run deploy                 # Build and deploy

# Wrangler Commands
wrangler login                 # Authenticate
wrangler tail                  # View live logs
wrangler kv:namespace list     # List namespaces
wrangler kv:key list PROFILES  # List all profiles
wrangler kv:key get PROFILES profile:test  # Get specific profile
wrangler kv:key delete PROFILES profile:test  # Delete profile
```

## Performance Tips

1. **Enable Gzip Compression**: Automatic on Cloudflare
2. **Minify JavaScript/CSS**: Already minimal HTML templates
3. **Use CDN**: Automatic with Cloudflare Workers
4. **Cache Profiles**: Add caching headers for profile pages

## Security Considerations

1. ✅ HTTPS enforced (Cloudflare)
2. ✅ CORS configured
3. ✅ Input validation on backend
4. ✅ No sensitive data in URLs
5. ⚠️ Consider rate limiting for large deployments

## Scaling

Your OneLink deployment can handle:
- 10,000+ requests per second
- Millions of profiles (limited by KV storage)
- Global distribution (100+ data centers)
- Zero cold starts

## Support & Resources

- **Cloudflare Docs**: https://developers.cloudflare.com/workers/
- **Wrangler CLI**: https://developers.cloudflare.com/workers/wrangler/
- **Hono Framework**: https://hono.dev
- **Community**: https://community.cloudflare.com

---

**Next Steps:**
1. ✅ Install Wrangler
2. ✅ Authenticate with Cloudflare
3. ✅ Set up KV namespace
4. ✅ Update wrangler.toml
5. ✅ Deploy with `npm run deploy`
6. ✅ Test your domain

**Deployment Time:** ~5 minutes

Good luck! 🚀
