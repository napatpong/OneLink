import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getProfile, saveProfile } from './lib/profiles';

type Bindings = {
  PROFILES: KVNamespace;
};

const app = new Hono<{ Bindings: Bindings }>();

// Enable CORS
app.use('*', cors());

// Routes

// Home page - redirect to /app or show landing
app.get('/', async (c) => {
  return c.html(getLandingHTML());
});

// Editor page (must come before /:username route)
app.get('/app', async (c) => {
  return c.html(getEditorHTML());
});

// API routes (must come before /:username route)
app.get('/api/profile/:username', async (c) => {
  const username = c.req.param('username');
  const profile = await getProfile(c.env.PROFILES, username);

  if (!profile) {
    return c.json({ error: 'Profile not found' }, 404);
  }

  return c.json(profile);
});

app.post('/api/profile', async (c) => {
  const body = await c.req.json();
  const { username, displayName, bio, avatar, thaiName, companyName, phone, email, facebook, instagram, line, youtube, thaiNameFontSize, nameFontSize, bioFontSize, backFontSize, nameAlign, links, theme } = body;

  if (!username || !displayName) {
    return c.json({ error: 'Username and display name are required' }, 400);
  }

  const profile = {
    username,
    displayName,
    bio: bio || '',
    avatar: avatar || '',
    thaiName: thaiName || '',
    companyName: companyName || '',
    phone: phone || '',
    email: email || '',
    facebook: facebook || '',
    instagram: instagram || '',
    line: line || '',
    youtube: youtube || '',
    thaiNameFontSize: thaiNameFontSize || 9,
    nameFontSize: nameFontSize || 14,
    bioFontSize: bioFontSize || 10,
    backFontSize: backFontSize || 8,
    nameAlign: nameAlign || 'center',
    links: links || [],
    theme: theme || 'light',
    createdAt: new Date().toISOString(),
  };

  await saveProfile(c.env.PROFILES, username, profile);

  return c.json({ success: true, profile });
});

app.get('/api/qrcode/:username', async (c) => {
  const username = c.req.param('username');
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=https://onelink.itc-group.co.th/${encodeURIComponent(username)}`;

  // Redirect to external QR code service
  return c.redirect(qrUrl);
});

// Get profile page (must come last due to wildcard :username parameter)
app.get('/:username', async (c) => {
  const username = c.req.param('username');
  const profile = await getProfile(c.env.PROFILES, username);

  if (!profile) {
    return c.json({ error: 'Profile not found' }, 404);
  }

  return c.html(getProfileHTML(profile));
});

export default app;

// HTML Templates
function getLandingHTML(): string {
  return `
    <!DOCTYPE html>
    <html lang="th">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>OneLink - Your Single Link Hub</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #333;
        }
        .container {
          text-align: center;
          background: white;
          padding: 60px 40px;
          border-radius: 20px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          max-width: 600px;
        }
        h1 {
          font-size: 48px;
          margin-bottom: 20px;
          color: #667eea;
        }
        p {
          font-size: 18px;
          margin-bottom: 30px;
          color: #666;
        }
        .buttons {
          display: flex;
          gap: 15px;
          justify-content: center;
        }
        button {
          padding: 15px 40px;
          font-size: 16px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .btn-primary {
          background: #667eea;
          color: white;
        }
        .btn-primary:hover {
          background: #5568d3;
          transform: translateY(-2px);
        }
        .btn-secondary {
          background: #f5f5f5;
          color: #667eea;
          border: 2px solid #667eea;
        }
        .btn-secondary:hover {
          background: #f0f0f0;
        }
        .features {
          margin-top: 50px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 20px;
          text-align: left;
        }
        .feature {
          padding: 20px;
          background: #f9f9f9;
          border-radius: 10px;
        }
        .feature h3 {
          color: #667eea;
          margin-bottom: 10px;
        }
        .feature p {
          font-size: 14px;
          margin-bottom: 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🔗 OneLink</h1>
        <p>สร้างลิงก์เดียว เชื่อมต่อทุกโลกออนไลน์ของคุณ</p>
        <div class="buttons">
          <button class="btn-primary" onclick="window.location.href='/app'">เริ่มต้นเลย</button>
          <button class="btn-secondary" onclick="alert('Demo mode')">ดูตัวอย่าง</button>
        </div>
        <div class="features">
          <div class="feature">
            <h3>📱 Multi Links</h3>
            <p>เชื่อมต่อหลาย ๆ ลิงก์ในที่เดียว</p>
          </div>
          <div class="feature">
            <h3>📊 QR Code</h3>
            <p>สร้าง QR Code สำหรับนามบัตร</p>
          </div>
          <div class="feature">
            <h3>🎨 Customize</h3>
            <p>ปรับแต่งสไตล์ตามต้องการ</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

function getEditorHTML(): string {
  return `
    <!DOCTYPE html>
    <html lang="th">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>OneLink Editor</title>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: #f5f5f5;
        }
        .navbar {
          background: white;
          padding: 10px 15px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .navbar h1 {
          font-size: 20px;
          color: #667eea;
        }
        .container {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 15px;
          padding: 15px;
          max-width: 1200px;
          margin: 0 auto;
        }
        .editor-section {
          background: white;
          padding: 20px;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        .form-group {
          margin-bottom: 12px;
        }
        label {
          display: block;
          margin-bottom: 4px;
          font-weight: 600;
          color: #333;
          font-size: 13px;
        }
        input, textarea {
          width: 100%;
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 13px;
          font-family: inherit;
          overflow: auto;
        }
        input {
          overflow-x: auto;
        }
        textarea {
          resize: vertical;
          min-height: 70px;
          overflow-y: auto;
        }
        input:focus, textarea:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        .link-item {
          background: #f9f9f9;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 10px;
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }
        .link-item input {
          flex: 1;
        }
        .link-item button {
          background: #ff6b6b;
          color: white;
          border: none;
          padding: 10px 15px;
          border-radius: 5px;
          cursor: pointer;
        }
        button {
          padding: 8px 16px;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }
        button:hover {
          background: #5568d3;
        }
        .btn-add {
          background: #51cf66;
        }
        .btn-add:hover {
          background: #40c057;
        }
        .preview {
          position: sticky;
          top: 20px;
        }
        .preview-card {
          perspective: 1000px;
          -webkit-perspective: 1000px;
          width: 100%;
          aspect-ratio: 16 / 10;
          cursor: pointer;
        }
        .preview-card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transition: transform 0.6s;
          -webkit-transition: -webkit-transform 0.6s;
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
        }
        .preview-card.flipped .preview-card-inner {
          transform: rotateY(180deg);
          -webkit-transform: rotateY(180deg);
        }
        .preview-card-face {
          position: absolute;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          display: flex;
          flex-direction: column;
          padding: 15px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          font-size: 12px;
        }
        .preview-card-front {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          align-items: center;
          justify-content: center;
          text-align: center;
          z-index: 2;
        }
        .preview-card-back {
          background: white;
          transform: rotateY(180deg);
          -webkit-transform: rotateY(180deg);
          color: #333;
          overflow-y: auto;
          z-index: 1;
        }
        .preview-bio {
          font-size: 12px;
          opacity: 0.9;
        }
        .preview-links {
          padding: 20px;
        }
        .preview-link {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          padding-left: 50px;
          margin-bottom: 12px;
          border-radius: 10px;
          text-decoration: none;
          color: white;
          font-weight: 600;
          font-size: 13px;
          transition: transform 0.2s, box-shadow 0.2s;
          position: relative;
        }
        .preview-link i {
          position: absolute;
          left: 15px;
          font-size: 20px;
        }
        .preview-qr {
          text-align: center;
          padding: 15px;
          border-top: 1px solid #eee;
        }
        .preview-qr img {
          width: 120px;
          height: 120px;
          object-fit: contain;
        }
        small {
          color: #999;
          font-size: 12px;
        }
        h2 {
          margin-bottom: 10px;
          margin-top: 10px;
          font-size: 16px;
        }
      </style>
    </head>
    <body>
      <div class="navbar">
        <h1>🔗 OneLink Editor</h1>
        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: nowrap;">
          <input type="text" id="loadUsername" placeholder="โหลด profile..." style="padding: 8px; border: 1px solid #ddd; border-radius: 6px; min-width: 120px; font-family: inherit; font-size: 13px;">
          <button onclick="loadProfile()" style="background: #34b7f1; margin: 0; padding: 8px 14px; white-space: nowrap;">โหลด</button>
          <button onclick="saveProfile()" style="padding: 8px 14px; white-space: nowrap;">บันทึก</button>
          <button onclick="previewProfile()" style="background: #51cf66; margin-left: 0; padding: 8px 14px; white-space: nowrap;">ดูตัวอย่าง</button>
        </div>
      </div>

      <div class="container">
        <div class="editor-section">
          <h2>ข้อมูลโปรไฟล์</h2>

          <div class="form-group">
            <label>Username (URL slug)</label>
            <input type="text" id="username" placeholder="yourname" required>
            <small>https://onelink.itc-group.co.th/<strong id="url-preview">yourname</strong></small>
          </div>

          <div class="form-group">
            <label>ชื่อแสดง</label>
            <input type="text" id="displayName" placeholder="Your Name" required>
          </div>

          <div class="form-group">
            <label>Bio</label>
            <textarea id="bio" placeholder="เขียนเกี่ยวกับตัวคุณ..."></textarea>
          </div>

          <div class="form-group">
            <label>Avatar URL</label>
            <input type="url" id="avatar" placeholder="https://example.com/avatar.jpg">
          </div>

          <h2 style="margin-top: 30px;">ตั้งค่า Card ด้านหน้า</h2>

          <div class="form-group">
            <label>ชื่อภาษาไทย</label>
            <input type="text" id="thaiName" placeholder="นาย ชื่อ นามสกุล" value="นาย ณพัทธ์พงษ์ สุดสนอง">
          </div>

          <div class="form-group">
            <label>บริษัท</label>
            <input type="text" id="companyName" placeholder="ชื่อบริษัท" value="บริษัท ไอ.ที.ซี. (1993) จำกัด">
          </div>

          <div class="form-group">
            <label>ขนาดตัวอักษร - ชื่อไทย</label>
            <input type="range" id="thaiNameFontSize" min="8" max="16" value="9" style="width: 100%;">
            <small id="thaiNameFontSizeDisplay">9px</small>
          </div>

          <div class="form-group">
            <label>ขนาดตัวอักษร - ชื่อ</label>
            <input type="range" id="nameFontSize" min="10" max="20" value="14" style="width: 100%;">
            <small id="nameFontSizeDisplay">14px</small>
          </div>

          <div class="form-group">
            <label>ขนาดตัวอักษร - Bio</label>
            <input type="range" id="bioFontSize" min="8" max="14" value="10" style="width: 100%;">
            <small id="bioFontSizeDisplay">10px</small>
          </div>

          <div class="form-group">
            <label>จัดแนว ชื่อ</label>
            <div style="display: flex; gap: 10px;">
              <label style="display: flex; align-items: center; gap: 5px; cursor: pointer; font-weight: normal;">
                <input type="radio" name="nameAlign" value="center" checked> กลาง
              </label>
              <label style="display: flex; align-items: center; gap: 5px; cursor: pointer; font-weight: normal;">
                <input type="radio" name="nameAlign" value="left"> ซ้าย
              </label>
              <label style="display: flex; align-items: center; gap: 5px; cursor: pointer; font-weight: normal;">
                <input type="radio" name="nameAlign" value="right"> ขวา
              </label>
            </div>
          </div>

          <h2 style="margin-top: 30px;">ตั้งค่า Card ด้านหลัง</h2>

          <div class="form-group">
            <label>เบอร์โทรศัพท์</label>
            <input type="text" id="phone" placeholder="089-213-1300" value="089-213-1300">
          </div>

          <div class="form-group">
            <label>อีเมล</label>
            <input type="email" id="email" placeholder="napatpong.s@itc-group.co.th" value="napatpong.s@itc-group.co.th">
          </div>

          <div class="form-group">
            <label>Facebook</label>
            <input type="text" id="facebook" placeholder="napatpong" value="napatpong">
          </div>

          <div class="form-group">
            <label>Instagram</label>
            <input type="text" id="instagram" placeholder="napatp0ng" value="napatp0ng">
          </div>

          <div class="form-group">
            <label>Line</label>
            <input type="text" id="line" placeholder="napatp0ng" value="napatp0ng">
          </div>

          <div class="form-group">
            <label>YouTube</label>
            <input type="text" id="youtube" placeholder="napatp0ng" value="napatp0ng">
          </div>

          <div class="form-group">
            <label>ขนาดตัวอักษร - ด้านหลัง</label>
            <input type="range" id="backFontSize" min="6" max="12" value="8" style="width: 100%;">
            <small id="backFontSizeDisplay">8px</small>
          </div>

          <h2 style="margin-top: 30px;">ลิงก์</h2>
          <div id="links-container"></div>
          <button class="btn-add" onclick="addLink()">+ เพิ่มลิงก์</button>
        </div>

        <div class="preview">
          <div class="preview-card" onclick="this.classList.toggle('flipped')">
            <div class="preview-card-inner">
              <div class="preview-card-face preview-card-front">
                <div id="preview-avatar" style="width: 50px; height: 50px; background: rgba(255,255,255,0.3); border-radius: 50%; margin-bottom: 8px;"></div>
                <div id="preview-thai-name" style="font-size: 9px; color: white; opacity: 0.9; margin-bottom: 2px;">นาย ณพัทธ์พงษ์ สุดสนอง</div>
                <div id="preview-name" style="font-size: 14px; font-weight: 600; margin-bottom: 3px; text-align: center;">Your Name</div>
                <div id="preview-bio" style="font-size: 10px; opacity: 0.9; margin-bottom: 10px; text-align: center;">Bio</div>
              </div>
              <div class="preview-card-face preview-card-back">
                <div style="position: absolute; top: 10px; left: 10px; right: 10px;">
                  <div style="font-size: 8px; font-weight: 900; color: #cc0000; margin-bottom: 1px; line-height: 1.1;">บริษัท ไอ.ที.ซี. (1993) จำกัด</div>
                  <div style="font-size: 9px; font-weight: 900; color: #cc0000; line-height: 1.1;">I.T.C. (1993) Co., Ltd.</div>
                </div>
                <div style="position: absolute; bottom: 10px; left: 10px; right: 10px; font-size: 7px; line-height: 1.6;">
                  <div style="display: flex; align-items: center; gap: 3px; margin-bottom: 2px;">
                    <i class="fa-solid fa-phone" style="width: 10px; color: #34b7f1;"></i>
                    <span>089-213-1300</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 3px; margin-bottom: 2px;">
                    <i class="fa-solid fa-envelope" style="width: 10px; color: #ea4335;"></i>
                    <span>napatpong.s@itc-group.co.th</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 3px; margin-bottom: 2px;">
                    <i class="fa-brands fa-facebook-f" style="width: 10px; color: #1877f2;"></i>
                    <span>napatpong</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 3px; margin-bottom: 2px;">
                    <i class="fa-brands fa-instagram" style="width: 10px; color: #e1306c;"></i>
                    <span>napatp0ng</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 3px; margin-bottom: 2px;">
                    <i class="fa-brands fa-line" style="width: 10px; color: #00b900;"></i>
                    <span>napatp0ng</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 3px;">
                    <i class="fa-brands fa-youtube" style="width: 10px; color: #ff0000;"></i>
                    <span>napatp0ng</span>
                  </div>
                </div>
                <div style="position: absolute; bottom: 8px; right: 8px; width: 50px; height: 50px;">
                  <img id="preview-card-back-qr" src="" style="width: 100%; height: 100%; object-fit: contain;" alt="QR Code">
                </div>
              </div>
            </div>
          </div>
          <div id="preview-links" style="margin-top: 15px;"></div>
          <div id="preview-qr" style="text-align: center; padding: 15px; border-top: 1px solid #eee; margin-top: 15px;"></div>
        </div>
      </div>

      <script>
        const linkPlatforms = [
          { name: 'Website', icon: 'fa-solid fa-globe', color: '#667eea' },
          { name: 'Line', icon: 'fa-brands fa-line', color: '#00b900' },
          { name: 'Facebook', icon: 'fa-brands fa-facebook-f', color: '#1877f2' },
          { name: 'Instagram', icon: 'fa-brands fa-instagram', color: '#e1306c' },
          { name: 'TikTok', icon: 'fa-brands fa-tiktok', color: '#000000' },
          { name: 'YouTube', icon: 'fa-brands fa-youtube', color: '#ff0000' },
          { name: 'Twitter', icon: 'fa-brands fa-x-twitter', color: '#000000' },
          { name: 'Telegram', icon: 'fa-brands fa-telegram', color: '#0088cc' },
          { name: 'WhatsApp', icon: 'fa-brands fa-whatsapp', color: '#25d366' },
          { name: 'Email', icon: 'fa-solid fa-envelope', color: '#ea4335' },
          { name: 'Phone', icon: 'fa-solid fa-phone', color: '#34b7f1' },
          { name: 'Map', icon: 'fa-solid fa-location-dot', color: '#ff5722' },
        ];

        let links = [];

        function addLink() {
          const id = Date.now();
          links.push({ id, platform: 'Website', url: '', title: '' });
          renderLinks();
        }

        function removeLink(id) {
          links = links.filter(l => l.id !== id);
          renderLinks();
        }

        function updateLink(id, field, value) {
          const link = links.find(l => l.id === id);
          if (link) {
            link[field] = value;
            updatePreview();
          }
        }

        function renderLinks() {
          const container = document.getElementById('links-container');
          container.innerHTML = links.map(link => {
            const selectOptions = linkPlatforms.map(p =>
              '<option value="' + p.name + '"' + (link.platform === p.name ? ' selected' : '') + '>' + p.name + '</option>'
            ).join('');
            return '<div class="link-item" style="display: flex; flex-direction: column; gap: 8px;"><div style="display: flex; gap: 8px;"><select onchange="updateLink(' + link.id + ', ' + "'platform'" + ', this.value)" style="min-width: 160px; padding: 8px; border: 1px solid #ddd; border-radius: 5px; flex-shrink: 0; font-size: 13px;">' + selectOptions + '</select><button onclick="removeLink(' + link.id + ')" style="background: #ff6b6b; padding: 8px 12px; flex-shrink: 0; font-size: 16px;">×</button></div><input type="text" placeholder="ชื่อที่ต้องการแสดง (เช่น My Website)" value="' + (link.title || '') + '" onchange="updateLink(' + link.id + ', ' + "'title'" + ', this.value)" onkeyup="updateLink(' + link.id + ', ' + "'title'" + ', this.value)" style="padding: 8px; border: 1px solid #ddd; border-radius: 5px; font-size: 12px; overflow-x: auto;"><input type="text" placeholder="https://..." value="' + link.url + '" onchange="updateLink(' + link.id + ', ' + "'url'" + ', this.value)" onkeyup="updateLink(' + link.id + ', ' + "'url'" + ', this.value)" style="padding: 8px; border: 1px solid #ddd; border-radius: 5px; overflow-x: auto;"></div>';
          }).join('');
          updatePreview();
        }

        function updatePreview() {
          document.getElementById('preview-name').textContent = document.getElementById('displayName').value || 'Your Name';
          document.getElementById('preview-bio').textContent = document.getElementById('bio').value || 'Bio';
          document.getElementById('preview-thai-name').textContent = document.getElementById('thaiName').value || 'นาย ชื่อ นามสกุล';

          const avatarElement = document.getElementById('preview-avatar');
          if (avatarElement && document.getElementById('avatar').value) {
            avatarElement.style.backgroundImage = 'url(' + document.getElementById('avatar').value + ')';
            avatarElement.style.backgroundSize = 'cover';
          }

          const thaiNameFontSize = document.getElementById('thaiNameFontSize').value;
          document.getElementById('preview-thai-name').style.fontSize = thaiNameFontSize + 'px';

          const nameFontSize = document.getElementById('nameFontSize').value;
          const nameAlign = document.querySelector('input[name="nameAlign"]:checked').value;
          document.getElementById('preview-name').style.fontSize = nameFontSize + 'px';
          document.getElementById('preview-name').style.textAlign = nameAlign;

          const bioFontSize = document.getElementById('bioFontSize').value;
          document.getElementById('preview-bio').style.fontSize = bioFontSize + 'px';
          document.getElementById('preview-bio').style.textAlign = nameAlign;

          const username = document.getElementById('username').value || 'yourname';
          const qrCodeUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=' + encodeURIComponent('https://onelink.itc-group.co.th/' + username);
          const qrElement = document.getElementById('preview-card-back-qr');
          if (qrElement) {
            qrElement.src = qrCodeUrl;
          }

          const backFontSize = document.getElementById('backFontSize').value;
          const previewBackElement = document.querySelector('.preview-card-back');
          if (previewBackElement) {
            const backInfoDiv = previewBackElement.querySelector('[style*="font-size"]');
            if (backInfoDiv) {
              backInfoDiv.style.fontSize = backFontSize + 'px';
            }
          }

          const linksHtml = links.map(link => {
            const platform = linkPlatforms.find(p => p.name === link.platform);
            const displayText = link.title || (platform ? link.platform : 'Link');
            const bgColor = platform ? platform.color : '#667eea';
            const iconClass = platform ? platform.icon : 'fa-solid fa-link';
            return '<div class="preview-link" style="background-color: ' + bgColor + ';"><i class="' + iconClass + '"></i>' + displayText + '</div>';
          }).join('');
          document.getElementById('preview-links').innerHTML = linksHtml;

          document.getElementById('url-preview').textContent = username;
        }

        async function saveProfile() {
          const username = document.getElementById('username').value.trim();
          if (!username) {
            alert('กรุณากรอก Username');
            return;
          }

          const profile = {
            username,
            displayName: document.getElementById('displayName').value,
            bio: document.getElementById('bio').value,
            avatar: document.getElementById('avatar').value,
            thaiName: document.getElementById('thaiName').value,
            companyName: document.getElementById('companyName').value,
            phone: document.getElementById('phone').value,
            email: document.getElementById('email').value,
            facebook: document.getElementById('facebook').value,
            instagram: document.getElementById('instagram').value,
            line: document.getElementById('line').value,
            youtube: document.getElementById('youtube').value,
            thaiNameFontSize: parseInt(document.getElementById('thaiNameFontSize').value),
            nameFontSize: parseInt(document.getElementById('nameFontSize').value),
            bioFontSize: parseInt(document.getElementById('bioFontSize').value),
            backFontSize: parseInt(document.getElementById('backFontSize').value),
            nameAlign: document.querySelector('input[name="nameAlign"]:checked').value,
            links,
            theme: 'light'
          };

          try {
            const response = await fetch('/api/profile', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(profile)
            });

            if (response.ok) {
              alert('✅ บันทึก Profile สำเร็จ!');
              generateQRCode(username);
            } else {
              alert('❌ เกิดข้อผิดพลาด: ' + response.status);
            }
            }
          } catch (error) {
            console.error('Error:', error);
            alert('เกิดข้อผิดพลาด: ' + error.message);
          }
        }

        async function generateQRCode(username) {
          const qrContainer = document.getElementById('preview-qr');
          qrContainer.innerHTML = '<p>กำลังสร้าง QR Code...</p>';

          try {
            const response = await fetch('/api/qrcode/' + username);
            if (response.ok) {
              const blob = await response.blob();
              const url = URL.createObjectURL(blob);
              qrContainer.innerHTML = '<p style="margin-bottom: 10px; font-size: 12px; color: #999;">QR Code</p><img src="' + url + '" alt="QR Code" style="width: 120px; height: 120px; object-fit: contain; display: block; margin: 0 auto;"><a href="' + url + '" download="onelink-' + username + '.png" style="display: block; margin-top: 10px; color: #667eea; text-decoration: none; font-size: 12px;">Download</a>';
            }
          } catch (error) {
            console.error('QR Code error:', error);
          }
        }

        async function loadProfile() {
          const username = document.getElementById('loadUsername').value.trim();
          if (!username) {
            alert('กรุณากรอก Username ที่ต้องการโหลด');
            return;
          }

          try {
            const response = await fetch('/api/profile/' + username);
            if (response.ok) {
              const profile = await response.json();
              document.getElementById('username').value = profile.username;
              document.getElementById('displayName').value = profile.displayName;
              document.getElementById('bio').value = profile.bio;
              document.getElementById('avatar').value = profile.avatar;
              document.getElementById('thaiName').value = profile.thaiName || 'นาย ณพัทธ์พงษ์ สุดสนอง';
              document.getElementById('companyName').value = profile.companyName || 'บริษัท ไอ.ที.ซี. (1993) จำกัด';

              document.getElementById('thaiNameFontSize').value = profile.thaiNameFontSize || 9;
              document.getElementById('thaiNameFontSizeDisplay').textContent = (profile.thaiNameFontSize || 9) + 'px';

              document.getElementById('nameFontSize').value = profile.nameFontSize || 14;
              document.getElementById('nameFontSizeDisplay').textContent = (profile.nameFontSize || 14) + 'px';

              document.getElementById('bioFontSize').value = profile.bioFontSize || 10;
              document.getElementById('bioFontSizeDisplay').textContent = (profile.bioFontSize || 10) + 'px';

              document.getElementById('phone').value = profile.phone || '089-213-1300';
              document.getElementById('email').value = profile.email || 'napatpong.s@itc-group.co.th';
              document.getElementById('facebook').value = profile.facebook || 'napatpong';
              document.getElementById('instagram').value = profile.instagram || 'napatp0ng';
              document.getElementById('line').value = profile.line || 'napatp0ng';
              document.getElementById('youtube').value = profile.youtube || 'napatp0ng';

              document.getElementById('backFontSize').value = profile.backFontSize || 8;
              document.getElementById('backFontSizeDisplay').textContent = (profile.backFontSize || 8) + 'px';

              const align = profile.nameAlign || 'center';
              document.querySelector('input[name="nameAlign"][value="' + align + '"]').checked = true;

              links = profile.links || [];
              renderLinks();
              updatePreview();
              generateQRCode(profile.username);
            } else {
              alert('ไม่พบ Profile นี้');
            }
          } catch (error) {
            console.error('Error:', error);
            alert('เกิดข้อผิดพลาด: ' + error.message);
          }
        }

        function previewProfile() {
          const username = document.getElementById('username').value;
          if (username) {
            window.open('/' + username, '_blank');
          } else {
            alert('กรุณากรอก Username ก่อน');
          }
        }

        document.getElementById('username').addEventListener('keyup', () => updatePreview());
        document.getElementById('displayName').addEventListener('keyup', () => updatePreview());
        document.getElementById('bio').addEventListener('keyup', () => updatePreview());
        document.getElementById('thaiName').addEventListener('keyup', () => updatePreview());
        document.getElementById('companyName').addEventListener('keyup', () => updatePreview());
        document.getElementById('avatar').addEventListener('change', () => updatePreview());
        document.getElementById('phone').addEventListener('keyup', () => updatePreview());
        document.getElementById('email').addEventListener('keyup', () => updatePreview());
        document.getElementById('facebook').addEventListener('keyup', () => updatePreview());
        document.getElementById('instagram').addEventListener('keyup', () => updatePreview());
        document.getElementById('line').addEventListener('keyup', () => updatePreview());
        document.getElementById('youtube').addEventListener('keyup', () => updatePreview());

        document.getElementById('thaiNameFontSize').addEventListener('input', (e) => {
          document.getElementById('thaiNameFontSizeDisplay').textContent = e.target.value + 'px';
          updatePreview();
        });

        document.getElementById('nameFontSize').addEventListener('input', (e) => {
          document.getElementById('nameFontSizeDisplay').textContent = e.target.value + 'px';
          updatePreview();
        });

        document.getElementById('bioFontSize').addEventListener('input', (e) => {
          document.getElementById('bioFontSizeDisplay').textContent = e.target.value + 'px';
          updatePreview();
        });

        document.getElementById('backFontSize').addEventListener('input', (e) => {
          document.getElementById('backFontSizeDisplay').textContent = e.target.value + 'px';
          updatePreview();
        });

        document.querySelectorAll('input[name="nameAlign"]').forEach(radio => {
          radio.addEventListener('change', () => updatePreview());
        });

        document.getElementById('loadUsername').addEventListener('keypress', (e) => {
          if (e.key === 'Enter') loadProfile();
        });

        addLink();
      </script>
    </body>
    </html>
  `;
}

function getProfileHTML(profile: any): string {
  const linkPlatforms: any = {
    'Website': { icon: 'fa-solid fa-globe', color: '#667eea' },
    'Line': { icon: 'fa-brands fa-line', color: '#00b900' },
    'Facebook': { icon: 'fa-brands fa-facebook-f', color: '#1877f2' },
    'Instagram': { icon: 'fa-brands fa-instagram', color: '#e1306c' },
    'TikTok': { icon: 'fa-brands fa-tiktok', color: '#000000' },
    'YouTube': { icon: 'fa-brands fa-youtube', color: '#ff0000' },
    'Twitter': { icon: 'fa-brands fa-x-twitter', color: '#000000' },
    'Telegram': { icon: 'fa-brands fa-telegram', color: '#0088cc' },
    'WhatsApp': { icon: 'fa-brands fa-whatsapp', color: '#25d366' },
    'Email': { icon: 'fa-solid fa-envelope', color: '#ea4335' },
    'Phone': { icon: 'fa-solid fa-phone', color: '#34b7f1' },
    'Map': { icon: 'fa-solid fa-location-dot', color: '#ff5722' },
  };

  const formatUrl = (url: string, platform: string): string => {
    if (!url) return '#';

    // Email links
    if (platform === 'Email' && !url.startsWith('mailto:')) {
      return `mailto:${url}`;
    }

    // Phone links
    if (platform === 'Phone' && !url.startsWith('tel:')) {
      return `tel:${url}`;
    }

    // Already has protocol
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:') || url.startsWith('tel:')) {
      return url;
    }

    // Platform-specific URLs
    switch(platform) {
      case 'Line':
        return `https://line.me/ti/p/${url}`;
      case 'Facebook':
        return `https://facebook.com/${url}`;
      case 'Instagram':
        return `https://instagram.com/${url}`;
      case 'TikTok':
        return `https://tiktok.com/@${url}`;
      case 'YouTube':
        return `https://youtube.com/@${url}`;
      case 'Twitter':
        return `https://twitter.com/${url}`;
      case 'Telegram':
        return `https://t.me/${url}`;
      case 'WhatsApp':
        return `https://wa.me/${url}`;
      case 'Map':
        return `https://maps.google.com/?q=${encodeURIComponent(url)}`;
      default:
        // For website, add https if no protocol
        return url.startsWith('http') ? url : `https://${url}`;
    }
  };

  const linksHTML = profile.links.map((link: any) => {
    const platform = linkPlatforms[link.platform] || { icon: 'fa-solid fa-link', color: '#667eea' };
    const formattedUrl = formatUrl(link.url, link.platform);
    const displayText = link.title || link.platform;
    return `<a href="${formattedUrl}" target="_blank" class="link" style="background-color: ${platform.color};"><i class="${platform.icon}"></i>${displayText}</a>`;
  }).join('');

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent('https://onelink.itc-group.co.th/' + profile.username)}`;

  const avatarStyle = profile.avatar ? `background-image: url('${profile.avatar}'); background-size: cover;` : '';

  return `
    <!DOCTYPE html>
    <html lang="th">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${profile.displayName} - OneLink</title>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 30px;
        }
        .profile-card {
          perspective: 1000px;
          -webkit-perspective: 1000px;
          width: 100%;
          max-width: 350px;
          aspect-ratio: 16 / 10;
          cursor: pointer;
        }
        .card-inner {
          position: relative;
          width: 100%;
          height: 100%;
          transition: transform 0.6s;
          -webkit-transition: -webkit-transform 0.6s;
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
        }
        .profile-card.flipped .card-inner {
          transform: rotateY(180deg);
          -webkit-transform: rotateY(180deg);
        }
        .card-face {
          position: absolute;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          display: flex;
          flex-direction: column;
          padding: 15px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        .card-front {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          align-items: center;
          justify-content: center;
          text-align: center;
          z-index: 2;
        }
        .card-back {
          background: white;
          transform: rotateY(180deg);
          -webkit-transform: rotateY(180deg);
          color: #333;
          padding: 15px;
          z-index: 1;
        }
        .card-avatar {
          width: 50px;
          height: 50px;
          background: white;
          border-radius: 50%;
          margin-bottom: 8px;
          object-fit: cover;
        }
        .card-name {
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 3px;
        }
        .card-company {
          font-size: 10px;
          opacity: 0.9;
          margin-bottom: 2px;
        }
        .card-position {
          font-size: 10px;
          opacity: 0.9;
          margin-bottom: 10px;
        }
        .card-contact {
          font-size: 9px;
          line-height: 1.4;
        }
        .card-contact-item {
          margin-bottom: 5px;
        }
        .card-links {
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px solid #eee;
        }
        .card-links-label {
          font-size: 10px;
          color: #999;
          margin-bottom: 5px;
          text-transform: uppercase;
        }
        .bio {
          font-size: 14px;
          opacity: 0.9;
        }
        .links-section {
          width: 100%;
          max-width: 350px;
        }
        .link {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 15px;
          padding-left: 50px;
          margin-bottom: 12px;
          border-radius: 10px;
          text-decoration: none;
          color: white;
          font-weight: 600;
          text-align: center;
          transition: transform 0.2s, box-shadow 0.2s;
          position: relative;
        }
        .link i {
          position: absolute;
          left: 15px;
          font-size: 20px;
        }
        .link:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
        }
      </style>
    </head>
    <body>
      <div class="container">
        <!-- Business Card -->
        <div class="profile-card" onclick="this.classList.toggle('flipped')">
          <div class="card-inner">
            <!-- Front: Business Card -->
            <div class="card-face card-front" style="background-image: url('${profile.avatar}'); background-size: cover; background-position: center;">
              <div style="position: absolute; inset: 0; background: linear-gradient(135deg, rgba(102, 126, 234, 0.9), rgba(118, 75, 162, 0.9));"></div>
              <div style="position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;">
                ${profile.avatar ? `<img src="${profile.avatar}" class="card-avatar" alt="Avatar">` : '<div class="card-avatar" style="background: rgba(255,255,255,0.3);"></div>'}
                <div style="font-size: ${profile.thaiNameFontSize || 11}px; color: white; opacity: 0.95; margin-bottom: 2px; text-align: ${profile.nameAlign || 'center'};">${profile.thaiName || 'นาย ชื่อ นามสกุล'}</div>
                <div class="card-name" style="font-size: ${profile.nameFontSize || 14}px; text-align: ${profile.nameAlign || 'center'};">${profile.displayName}</div>
                <div class="card-bio" style="font-size: ${profile.bioFontSize || 10}px; opacity: 0.9; margin-bottom: 10px; max-width: 90%; text-align: ${profile.nameAlign || 'center'};">${profile.bio || 'Digital Link Hub'}</div>
              </div>
            </div>

            <!-- Back: Business Info -->
            <div class="card-face card-back">
              <div style="position: absolute; top: 15px; left: 15px; right: 15px;">
                <div style="font-size: 10px; font-weight: 900; color: #cc0000; margin-bottom: 2px; line-height: 1.2;">${profile.companyName || 'บริษัท ไอ.ที.ซี. (1993) จำกัด'}</div>
              </div>
              <div style="position: absolute; bottom: 15px; left: 15px; right: 15px; font-size: ${profile.backFontSize || 8}px; line-height: 1.8;">
                ${profile.phone ? `<div style="display: flex; align-items: center; gap: 4px; margin-bottom: 3px;"><i class="fa-solid fa-phone" style="width: 12px; color: #34b7f1;"></i><span>${profile.phone}</span></div>` : ''}
                ${profile.email ? `<div style="display: flex; align-items: center; gap: 4px; margin-bottom: 3px;"><i class="fa-solid fa-envelope" style="width: 12px; color: #ea4335;"></i><span>${profile.email}</span></div>` : ''}
                ${profile.facebook ? `<div style="display: flex; align-items: center; gap: 4px; margin-bottom: 3px;"><i class="fa-brands fa-facebook-f" style="width: 12px; color: #1877f2;"></i><span>${profile.facebook}</span></div>` : ''}
                ${profile.instagram ? `<div style="display: flex; align-items: center; gap: 4px; margin-bottom: 3px;"><i class="fa-brands fa-instagram" style="width: 12px; color: #e1306c;"></i><span>${profile.instagram}</span></div>` : ''}
                ${profile.line ? `<div style="display: flex; align-items: center; gap: 4px; margin-bottom: 3px;"><i class="fa-brands fa-line" style="width: 12px; color: #00b900;"></i><span>${profile.line}</span></div>` : ''}
                ${profile.youtube ? `<div style="display: flex; align-items: center; gap: 4px;"><i class="fa-brands fa-youtube" style="width: 12px; color: #ff0000;"></i><span>${profile.youtube}</span></div>` : ''}
              </div>
              <div style="position: absolute; bottom: 10px; right: 10px; width: 60px; height: 60px;">
                <img src="${qrCodeUrl}" style="width: 100%; height: 100%; object-fit: contain;" alt="QR Code">
              </div>
            </div>
          </div>
        </div>

        <!-- Links Section Below Card -->
        <div class="links-section">
          ${linksHTML}
        </div>
      </div>
    </body>
    </html>
  `;
}
