import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';

const targetDir = path.resolve(process.cwd(), 'client/public/media/instagram');
const videoDir = path.resolve(process.cwd(), 'client/public/media/videos');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}
if (!fs.existsSync(videoDir)) {
  fs.mkdirSync(videoDir, { recursive: true });
}

async function downloadFile(url: string, destPath: string): Promise<boolean> {
  return new Promise((resolve) => {
    const file = fs.createWriteStream(destPath);
    const client = url.startsWith('https') ? https : http;
    
    client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (response) => {
      if (response.statusCode === 200 || response.statusCode === 206) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`✅ Downloaded: ${destPath}`);
          resolve(true);
        });
      } else if (response.statusCode && response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        // Handle redirect
        downloadFile(response.headers.location, destPath).then(resolve);
      } else {
        file.close();
        fs.unlink(destPath, () => {});
        console.warn(`⚠️ HTTP ${response.statusCode} for ${url}`);
        resolve(false);
      }
    }).on('error', (err) => {
      file.close();
      fs.unlink(destPath, () => {});
      console.warn(`❌ Error downloading ${url}:`, err.message);
      resolve(false);
    });
  });
}

const mediaItems = [
  {
    name: 'ranganatha_moolavirat.jpg',
    url: 'https://scontent-bom2-4.cdninstagram.com/v/t51.82787-15/778034832_18091035629146160_7472895074044000020_n.heic?stp=dst-jpg_e35_tt6&_nc_cat=106&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'venkateswara_alankaram.jpg',
    url: 'https://scontent-bom2-4.cdninstagram.com/v/t51.82787-15/775376589_18091039535146160_1636436549508088124_n.heic?stp=dst-jpg_e35_tt6&_nc_cat=107&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'padmavathi_devi.jpg',
    url: 'https://scontent-bom5-2.cdninstagram.com/v/t51.82787-15/782543545_18092345615146160_5130781186982428038_n.heic?stp=dst-jpg_e35_tt6&_nc_cat=104&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'andal_thayar.jpg',
    url: 'https://scontent-bom5-2.cdninstagram.com/v/t51.82787-15/783433334_18092344760146160_2052115511016000073_n.heic?stp=dst-jpg_e35_tt6&_nc_cat=104&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'swayambhu_hanuman.jpg',
    url: 'https://scontent-bom2-3.cdninstagram.com/v/t51.82787-15/778794339_18091289678146160_8268537605531795645_n.heic?stp=dst-jpg_e35_tt6&_nc_cat=101&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'varalakshmi_vratam.jpg',
    url: 'https://scontent-bom5-2.cdninstagram.com/v/t51.82787-15/779957694_18091398956146160_178130429066875006_n.heic?stp=dst-jpg_e35_tt6&_nc_cat=102&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'saturday_pallaki_darshan.jpg',
    url: 'https://scontent-bom2-3.cdninstagram.com/v/t51.82787-15/782253636_18092340932146160_8489436430164556594_n.heic?stp=dst-jpg_e35_tt6&_nc_cat=101&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'kalyana_mahotsavam_thumb.jpg',
    url: 'https://scontent-bom2-4.cdninstagram.com/v/t51.71878-15/825324539_1895314601875880_5876420257199912096_n.jpg?stp=dst-jpg_e15_tt6&_nc_cat=106&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'om_namo_venkatesaya_thumb.jpg',
    url: 'https://scontent-bom5-1.cdninstagram.com/v/t51.71878-15/827856290_1570200418192615_1118657791939221566_n.jpg?stp=dst-jpg_e15_tt6&_nc_cat=111&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'pallaki_seva_thumb.jpg',
    url: 'https://scontent-bom5-1.cdninstagram.com/v/t15.5256-10/789424571_1452548450031122_6587667452259214856_n.jpg?stp=dst-jpg_e15_tt6&_nc_cat=109&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'krishnashtami_thumb.jpg',
    url: 'https://scontent-bom2-4.cdninstagram.com/v/t51.71878-15/796416265_1748902722985782_4339387436034934666_n.jpg?stp=dst-jpg_e15_tt6&_nc_cat=106&_nc_sid=58cdad',
    type: 'image'
  },
  {
    name: 'harati_ranganatha_thumb.jpg',
    url: 'https://scontent-bom5-2.cdninstagram.com/v/t51.71878-15/787507266_2059482428264790_8171963929941832297_n.jpg?stp=dst-jpg_e15_tt6&_nc_cat=104&_nc_sid=58cdad',
    type: 'image'
  }
];

const videoItems = [
  {
    name: 'kalyanotsavam_stream.mp4',
    url: 'https://scontent-bom2-3.cdninstagram.com/o1/v/t2/f2/m367/AQMrldAXJ8K7gUSsoykfyIh9FlM4MAvg8sQRaxb28DWi9ur8tSeAoKV8LzT5xcW9YmegaWPCBMDxt6wFNIp4sKd10T1mZtJeFJ53vqMhhzkJjg.mp4?_nc_cat=103&_nc_sid=9ca052'
  },
  {
    name: 'pallaki_seva_stream.mp4',
    url: 'https://scontent-bom2-4.cdninstagram.com/o1/v/t2/f2/m367/AQOUQgy6T-GJGWm3thseXMcM6b1d_8NMi4zhHcVlDpA2z8R9yjNa6ougxaES6AYnyB34P1HIcSQ4jJO2Ue0UQKF638xUQkXApQy267Q.mp4?_nc_cat=107&_nc_sid=9ca052'
  }
];

async function run() {
  console.log('📥 Downloading official photos & thumbnails...');
  for (const item of mediaItems) {
    const dest = path.join(targetDir, item.name);
    await downloadFile(item.url, dest);
  }

  console.log('🎥 Downloading official video clips...');
  for (const item of videoItems) {
    const dest = path.join(videoDir, item.name);
    await downloadFile(item.url, dest);
  }
  console.log('✨ Download process finished!');
}

run();
