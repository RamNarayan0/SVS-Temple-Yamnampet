import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Seva from './models/Seva.js';
import SevaSlot from './models/SevaSlot.js';
import Schedule from './models/Schedule.js';
import DonationCategory from './models/DonationCategory.js';
import Festival from './models/Festival.js';
import Announcement from './models/Announcement.js';
import FAQ from './models/FAQ.js';
import GalleryAlbum from './models/GalleryAlbum.js';
import GalleryImage from './models/GalleryImage.js';
import GalleryVideo from './models/GalleryVideo.js';
import AudioTrack from './models/AudioTrack.js';
import TempleSettings from './models/TempleSettings.js';

export async function seedDatabase(force: boolean = false): Promise<void> {
  try {
    const sevaCount = await Seva.countDocuments();
    if (sevaCount > 0 && !force) {
      console.log('🌱 Database already seeded. Skipping seed.');
      return;
    }

    if (force) {
      console.log('🧹 Clearing old database records for fresh official seed...');
      await Promise.all([
        User.deleteMany({}),
        Seva.deleteMany({}),
        SevaSlot.deleteMany({}),
        Schedule.deleteMany({}),
        DonationCategory.deleteMany({}),
        Festival.deleteMany({}),
        Announcement.deleteMany({}),
        FAQ.deleteMany({}),
        GalleryAlbum.deleteMany({}),
        GalleryImage.deleteMany({}),
        GalleryVideo.deleteMany({}),
        AudioTrack.deleteMany({}),
        TempleSettings.deleteMany({}),
      ]);
    }

    console.log('🌱 Seeding MongoDB database with Official Temple identity...');

    // 1. Users (Admin and Devotee)
    const salt = await bcrypt.genSalt(10);
    const adminHash = await bcrypt.hash('admin123', salt);
    const userHash = await bcrypt.hash('devotee123', salt);

    await User.create([
      {
        name: 'Temple Administrator',
        email: 'admin@sriranganadhaswamytemple.org',
        phone: '+91 9876543210',
        passwordHash: adminHash,
        role: 'SUPER_ADMIN',
        city: 'Hyderabad',
        isVerified: true,
      },
      {
        name: 'Temple Administrator (Legacy Login)',
        email: 'admin@svtemple.org',
        phone: '+91 9876543210',
        passwordHash: adminHash,
        role: 'SUPER_ADMIN',
        city: 'Hyderabad',
        isVerified: true,
      },
      {
        name: 'Ram Narayan',
        email: 'ram@example.com',
        phone: '+91 9876543211',
        passwordHash: userHash,
        role: 'USER',
        city: 'Secunderabad',
        isVerified: true,
      },
    ]);

    // 2. Sevas Catalog
    const sevasData = [
      {
        name: 'Suprabhatham',
        teluguName: 'సుప్రభాతం',
        slug: 'suprabhatham',
        description: 'Sacred dawn awakening seva of Lord Sri Ranganatha Swamy with vedic hymns and deepam.',
        category: 'DAILY_SEVA',
        price: 0,
        duration: 30,
        capacity: 50,
        availableDays: [0, 1, 2, 3, 4, 5, 6],
        reportingTime: '05:45 AM',
        reportingLocation: 'Temple Sanctum Entrance Gate',
        instructions: 'Devotees are requested to arrive 15 minutes before the seva. Traditional attire is mandatory.',
        isBookable: true,
        isFeatured: true,
        isPublished: true,
        isVerified: true,
        displayOrder: 1,
      },
      {
        name: 'Archana',
        teluguName: 'అర్చన',
        slug: 'archana',
        description: 'Sacred offering of tulasi, fragrant flowers, and chanting of divine names for family blessings.',
        category: 'DAILY_SEVA',
        price: 50,
        duration: 15,
        capacity: 50,
        availableDays: [0, 1, 2, 3, 4, 5, 6],
        reportingTime: '08:00 AM',
        reportingLocation: 'Inner Sanctum Queue',
        instructions: 'Devotees may provide gothram and nakshatram for sankalpam.',
        isBookable: true,
        isFeatured: true,
        isPublished: true,
        isVerified: true,
        displayOrder: 2,
      },
      {
        name: 'Abhishekam',
        teluguName: 'అభిషేకం',
        slug: 'abhishekam',
        description: 'Solemn sacred ceremonial bath of the deity with panchamritam, milk, honey, and sacred water.',
        category: 'SPECIAL_SEVA',
        price: 200,
        duration: 45,
        capacity: 25,
        availableDays: [0, 1, 2, 3, 4, 5, 6],
        reportingTime: '06:45 AM',
        reportingLocation: 'Main Mandapam',
        instructions: 'Traditional dhoti/kurta for men, saree/chudidhar for women. Present digital QR pass.',
        isBookable: true,
        isFeatured: true,
        isPublished: true,
        isVerified: true,
        displayOrder: 3,
      },
      {
        name: 'Ekantha Seva',
        teluguName: 'ఏకాంత సేవ',
        slug: 'ekantha-seva',
        description: 'Night devotional lali and mangala harathi seva before sacred sanctum closing.',
        category: 'DAILY_SEVA',
        price: 0,
        duration: 30,
        capacity: 40,
        availableDays: [0, 1, 2, 3, 4, 5, 6],
        reportingTime: '08:00 PM',
        reportingLocation: 'Inner Sanctum Mandapam',
        instructions: 'Silent contemplation in the peaceful sanctum twilight.',
        isBookable: true,
        isFeatured: true,
        isPublished: true,
        isVerified: true,
        displayOrder: 4,
      },
      {
        name: 'Kalyanotsavam',
        teluguName: 'కల్యాణోత్సవం',
        slug: 'kalyanotsavam',
        description: 'Celestial wedding ceremony of Sri Ranganatha Swamy and His divine consorts with Vedic rituals.',
        category: 'SPECIAL_SEVA',
        price: 500,
        duration: 90,
        capacity: 20,
        availableDays: [0, 5, 6], // Fri, Sat, Sun
        reportingTime: '10:00 AM',
        reportingLocation: 'Kalyana Mandapam',
        instructions: 'One ticket admits a couple. Seshavastram and prasadam provided after the seva.',
        isBookable: true,
        isFeatured: true,
        isPublished: true,
        isVerified: true,
        displayOrder: 5,
      },
      {
        name: 'Sahasranama Archana',
        teluguName: 'సహస్రనామ అర్చన',
        slug: 'sahasranama-archana',
        description: 'Recitation of 1,000 sacred names of the Supreme Lord accompanied by lotus and tulasi petals.',
        category: 'DAILY_SEVA',
        price: 100,
        duration: 40,
        capacity: 30,
        availableDays: [0, 1, 2, 3, 4, 5, 6],
        reportingTime: '08:45 AM',
        reportingLocation: 'Mukha Mandapam',
        instructions: 'Please maintain silence during the holy chanting.',
        isBookable: true,
        isFeatured: false,
        isPublished: true,
        isVerified: true,
        displayOrder: 6,
      },
    ];

    const createdSevas = await Seva.insertMany(sevasData);

    // 3. Generate Slots for next 14 days
    const slotTimes: Record<string, { start: string; end: string }> = {
      suprabhatham: { start: '06:00', end: '06:30' },
      archana: { start: '08:30', end: '08:45' },
      abhishekam: { start: '07:00', end: '07:45' },
      'ekantha-seva': { start: '20:00', end: '20:30' },
      kalyanotsavam: { start: '10:30', end: '12:00' },
      'sahasranama-archana': { start: '09:00', end: '09:40' },
    };

    const slotsToInsert: any[] = [];
    const today = new Date();

    for (const seva of createdSevas) {
      const times = slotTimes[seva.slug] || { start: '08:00', end: '08:30' };

      for (let i = 0; i < 14; i++) {
        const slotDate = new Date(today);
        slotDate.setDate(slotDate.getDate() + i);
        const dateStr = slotDate.toISOString().split('T')[0];
        const dayOfWeek = slotDate.getDay();

        if (seva.availableDays.includes(dayOfWeek)) {
          slotsToInsert.push({
            sevaId: seva._id,
            date: dateStr,
            startTime: times.start,
            endTime: times.end,
            capacity: seva.capacity,
            bookedCount: 0,
            status: 'AVAILABLE',
          });
        }
      }
    }

    if (slotsToInsert.length > 0) {
      await SevaSlot.insertMany(slotsToInsert);
    }

    // 4. Daily Schedule
    const scheduleItems: any[] = [];
    const dailyEvents = [
      { title: 'Temple Opening & Suprabhatham', titleTe: 'దేవాలయ ప్రవేశం & సుప్రభాతం', startTime: '05:30', endTime: '06:30', displayOrder: 1 },
      { title: 'Morning Darshan & Archana', titleTe: 'ఉదయ దర్శనం & అర్చన', startTime: '06:30', endTime: '12:00', displayOrder: 2 },
      { title: 'Afternoon Break (Kavatam Bandhanam)', titleTe: 'మధ్యాహ్న విరామం', startTime: '12:00', endTime: '16:00', displayOrder: 3 },
      { title: 'Evening Darshan & Special Deeparadhana', titleTe: 'సాయంత్ర దర్శనం & దీపారాధన', startTime: '16:00', endTime: '20:00', displayOrder: 4 },
      { title: 'Ekantha Seva & Temple Closing', titleTe: 'ఏకాంత సేవ & ఆలయ మూసివేత', startTime: '20:00', endTime: '20:30', displayOrder: 5 },
    ];

    for (let day = 0; day <= 6; day++) {
      for (const event of dailyEvents) {
        scheduleItems.push({
          title: event.title,
          titleTe: event.titleTe,
          type: 'NORMAL',
          dayOfWeek: day,
          startTime: event.startTime,
          endTime: event.endTime,
          isActive: true,
          displayOrder: event.displayOrder,
        });
      }
    }
    await Schedule.insertMany(scheduleItems);

    // 5. Donation Categories
    await DonationCategory.insertMany([
      { name: 'Annadanam (Sacred Prasadam Scheme)', nameTe: 'అన్నదానం', description: 'Supports daily sacred food and prasadam distribution to visiting devotees.', displayOrder: 1 },
      { name: 'Temple Maintenance & Sanctum Renovation', nameTe: 'దేవాలయ నిర్వహణ', description: 'Supports temple upkeep, sacred lamps, and heritage preservation.', displayOrder: 2 },
      { name: 'Nitya Deeparadhana & Pushpalankaram', nameTe: 'నిత్య దీపారాధన & పుష్పాలంకరణ', description: 'Supports daily oil lamps, ghee deepams, and fresh flower garlands.', displayOrder: 3 },
      { name: 'Goshala (Sacred Cow Protection)', nameTe: 'గోశాల సంరక్షణ', description: 'Supports feed, shelter, and medical care for sacred temple cows.', displayOrder: 4 },
    ]);

    // 6. Festivals
    await Festival.insertMany([
      {
        name: 'Sri Ranganatha Swamy Brahmotsavam 2026',
        teluguName: 'శ్రీ రంగనాథ స్వామి బ్రహ్మోత్సవాలు 2026',
        slug: 'ranganatha-brahmotsavam-2026',
        description: 'Annual grand Brahmotsavam festival with special vahana sevas, rathotsavam, and cultural programs.',
        startDate: '2026-10-10',
        endDate: '2026-10-19',
        status: 'UPCOMING',
        isPublished: true,
        isVerified: true,
        schedule: [
          { date: '2026-10-10', time: '09:00', eventName: 'Dwajarohanam (Sacred Flag Hoisting)', eventNameTe: 'ధ్వజారోహణం', description: 'Inaugural ceremony of annual Brahmotsavams.' },
          { date: '2026-10-14', time: '19:00', eventName: 'Garuda Vahana Seva', eventNameTe: 'గరుడ వాహన సేవ', description: 'Grand night procession on the golden Garuda mount.' },
          { date: '2026-10-19', time: '10:00', eventName: 'Chakrasnanam & Dwajavarohanam', eventNameTe: 'చక్రస్నానం & ధ్వజావరోహణం', description: 'Concluding sacred bath and flag lowering.' },
        ],
      },
      {
        name: 'Vaikunta Ekadasi (Uttara Dwara Darshanam)',
        teluguName: 'వైకుంఠ ఏకాదశి (ఉత్తర ద్వార దర్శనం)',
        slug: 'vaikunta-ekadasi-2026',
        description: 'Auspicious northern entrance (Uttara Dwara) darshan of Sri Ranganatha Swamy on Mokshada Ekadasi.',
        startDate: '2026-12-20',
        endDate: '2026-12-20',
        status: 'UPCOMING',
        isPublished: true,
        isVerified: true,
        schedule: [
          { date: '2026-12-20', time: '04:00', eventName: 'Uttara Dwara Darshanam Opens', eventNameTe: 'ఉత్తర ద్వార దర్శనం ప్రారంభం', description: 'Opening of the holy Vaikunta gateway for all devotees.' },
        ],
      },
    ]);

    // 7. Announcements
    await Announcement.insertMany([
      {
        title: 'Official Instagram Media & Updates Connected',
        titleTe: 'అధికారిక ఇన్‌స్టాగ్రామ్ పేజీ & సమాచారం',
        description: 'Devotees can follow our verified Instagram @sriranganadhaswamytemple for daily alankaram, event reels, and temple celebrations.',
        type: 'GENERAL',
        priority: 'HIGH',
        startDate: '2026-09-01',
        isPinned: true,
        isPublished: true,
        isEmergency: false,
      },
      {
        title: 'Online Seva Booking & Devotee Pass Portal Active',
        titleTe: 'ఆన్‌లైన్ సేవా బుకింగ్ & పాస్ పోర్టల్ ప్రత్యక్షం',
        description: 'Devotees can book seva slots, receive digital QR passes, and view daily darshan timings online.',
        type: 'BOOKING',
        priority: 'NORMAL',
        startDate: '2026-09-20',
        isPinned: false,
        isPublished: true,
        isEmergency: false,
      },
    ]);

    // 8. FAQs
    await FAQ.insertMany([
      {
        question: 'What are the daily temple darshan timings?',
        questionTe: 'దేవాలయ రోజువారీ దర్శన వేళలు ఏమిటి?',
        answer: 'The temple is open daily for devotees from 05:30 AM to 12:00 PM and from 04:00 PM to 08:30 PM.',
        category: 'GENERAL',
        displayOrder: 1,
        isActive: true,
      },
      {
        question: 'How do I book a Seva online and get a pass?',
        questionTe: 'ఆన్‌లైన్‌లో సేవను ఎలా బుక్ చేసుకోవాలి?',
        answer: 'Navigate to the Sevas section, choose your desired Seva, select an available date and slot, enter devotee details, and confirm. A digital QR pass and receipt will be generated instantly.',
        category: 'BOOKING',
        displayOrder: 2,
        isActive: true,
      },
      {
        question: 'Where can I see official photographs and videos of the temple?',
        questionTe: 'దేవాలయ ఫోటోలు మరియు వీడియోలను ఎక్కడ చూడవచ్చు?',
        answer: 'Visit our Gallery page or follow our official Instagram profile at @sriranganadhaswamytemple for daily alankaram and festival updates.',
        category: 'VISIT',
        displayOrder: 3,
        isActive: true,
      },
      {
        question: 'What is the recommended dress code?',
        questionTe: 'దేవాలయ ప్రవేశానికి డ్రెస్ కోడ్ ఉందా?',
        answer: 'Traditional Indian attire is recommended. Men: Dhoti/Kurta or formal trousers. Women: Saree, Chudidhar, or traditional dress.',
        category: 'VISIT',
        displayOrder: 4,
        isActive: true,
      },
    ]);

    // 9. Gallery Albums, Official Instagram Media & Videos
    const album = await GalleryAlbum.create({
      name: 'Sri Ranganatha Swamy Temple Sanctorum & Festivals',
      nameTe: 'శ్రీ రంగనాథ స్వామి సన్నిధి & ఉత్సవాలు',
      slug: 'temple-sanctum-festivals',
      description: 'Official verified photographs and festive moments from Sri Ranganatha Swamy Temple.',
      isPublished: true,
      displayOrder: 1,
    });

    await GalleryImage.insertMany([
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_1.png',
        thumbnailUrl: '/media/photos/insta_photo_1.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/p/DcP5BexhnMt/',
        caption: 'Cosmic Sleeper - Sri Ranganatha Swamy Moolavirat Darshan',
        captionTe: 'శ్రీ రంగనాథ స్వామి వారి మూలవిరాట్ దివ్య దర్శనం',
        altText: 'Cosmic sleeper Lord Sri Ranganatha Swamy Sanctum Shrine',
        category: 'DEITY',
        context: 'HERO',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 1,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_2.png',
        thumbnailUrl: '/media/photos/insta_photo_2.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/p/DcP8Ql9hxxG/',
        caption: 'Akhila Loka Nivasaya Lord Venkateswara Alankaram',
        captionTe: 'అఖిల లోక నివాసాయ శ్రీ వేంకటేశ్వర దివ్యాలంకారం',
        altText: 'Lord Venkateswara Swami sacred alankaram with crown and tulasi garland',
        category: 'DEITY',
        context: 'ARCHANA',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 2,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_3.png',
        thumbnailUrl: '/media/photos/insta_photo_3.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/p/Dcd2FDdB4fI/',
        caption: 'Sri Padmavathi Devi Ammavari Sannidhi',
        captionTe: 'శ్రీ పద్మావతి దేవి అమ్మవారి సన్నిధి',
        altText: 'Goddess Padmavathi Devi divine darshan and floral decorations',
        category: 'DEITY',
        context: 'ARCHANA',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 3,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_4.png',
        thumbnailUrl: '/media/photos/insta_photo_4.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/p/Dcd1h87Bjny/',
        caption: 'Sri Andal Thayar Sannidhi & Garland Seva',
        captionTe: 'శ్రీ ఆండాళ్ తల్లి సన్నిధి & పూలమాల సేవ',
        altText: 'Sri Andal Thayar sanctum shrine with auspicious deepams',
        category: 'DEITY',
        context: 'SUPRABHATHAM',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 4,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_5.png',
        thumbnailUrl: '/media/photos/insta_photo_5.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/p/DcSuLRVBZnw/',
        caption: 'Swayambhu Lord Hanuman & Anjaneya Swamy Shrine',
        captionTe: 'స్వయంభూ శ్రీ ఆంజనేయ స్వామి వారి సన్నిధి',
        altText: 'Swayambhu Lord Hanuman shrine at Yamnampet',
        category: 'TEMPLE',
        context: 'VISIT',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 5,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_6.png',
        thumbnailUrl: '/media/photos/insta_photo_6.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/p/DcT0ZKFAapU/',
        caption: 'Varalakshmi Vratam with Revered Kashi Peethadhipathi',
        captionTe: 'వరలక్ష్మీ వ్రత మహోత్సవం - పూజ్య కాశీ పీఠాధిపతుల సమక్షంలో',
        altText: 'Blessed moments from Varalakshmi Vratam with Kashi Peethadhipathi',
        category: 'FESTIVALS',
        context: 'FESTIVAL',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 6,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_7.png',
        thumbnailUrl: '/media/photos/insta_photo_7.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/p/Dcd0KL4hweW/',
        caption: 'Saturday Pallaki Seva & Divine Blessing Moments',
        captionTe: 'శనివారపు పల్లకీ సేవ & భక్తుల దీవెనలు',
        altText: 'Saturday Pallaki Seva Darshanam at Yamnampet, Ghatkesar',
        category: 'SEVAS',
        context: 'GALLERY',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 7,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_8.png',
        thumbnailUrl: '/media/photos/insta_photo_8.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/Dd5pa2mBz7V/',
        caption: 'Srinivasa Maasa Kalyana Mahotsavam Celebrations',
        captionTe: 'శ్రీనివాస మాస కల్యాణ మహోత్సవ దృశ్యాలు',
        altText: 'Celestial wedding rituals and floral decorations at the temple',
        category: 'FESTIVALS',
        context: 'KALYANOTSAVAM',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 8,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_9.png',
        thumbnailUrl: '/media/photos/insta_photo_9.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/Dd0a0tpBWbJ/',
        caption: 'Om Namo Venkatesaya Namaha - Temple Darshan',
        captionTe: 'ఓం నమో వేంకటేశాయ నమః - ఆలయ దర్శన దృశ్యం',
        altText: 'Temple sanctum darshan and spiritual atmosphere',
        category: 'DAILY_POOJA',
        context: 'GALLERY',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 9,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_10.png',
        thumbnailUrl: '/media/photos/insta_photo_10.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/DcoTcuwhpFe/',
        caption: 'Swami Vari Pallaki Seva Divine Procession',
        captionTe: 'స్వామి వారి పల్లకీ సేవ దివ్య ఊరేగింపు',
        altText: 'Devotees carrying the Lord in the sacred palanquin',
        category: 'SEVAS',
        context: 'GALLERY',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 10,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_11.png',
        thumbnailUrl: '/media/photos/insta_photo_11.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/Dc7ayYZBQax/',
        caption: 'Sri Krishnashtami Divine Pooja Celebrations',
        captionTe: 'శ్రీ కృష్ణాష్టమి ప్రత్యేక పూజోత్సవాలు',
        altText: 'Krishnashtami special decorations and devotional pooja',
        category: 'FESTIVALS',
        context: 'FESTIVAL',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 11,
      },
      {
        albumId: album._id,
        imageUrl: '/media/photos/insta_photo_12.png',
        thumbnailUrl: '/media/photos/insta_photo_12.png',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/DciKj7VBnRO/',
        caption: 'Auspicious Mangala Harati to Sri Ranganatha Swamy',
        captionTe: 'శ్రీ రంగనాథ స్వామికి పూజ్య స్వామీజీ సమర్పించిన మంగళ హారతి',
        altText: 'Sacred camphor aarati offered to Lord Sri Ranganatha Swamy',
        category: 'DAILY_POOJA',
        context: 'GALLERY',
        sourceType: 'OFFICIAL_INSTAGRAM',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 12,
      },
    ]);

    // 9b. Official Temple Videos (Gallery)
    await GalleryVideo.insertMany([
      {
        title: 'Srinivasa Maasa Kalyana Mahotsavam',
        titleTe: 'శ్రీనివాస మాస కల్యాణ మహోత్సవం',
        caption: 'Sacred Kalyanotsavam celebrations and celestial wedding rituals at Sri Ranganatha Swamy Temple, Yamnampet.',
        captionTe: 'యమనంపేట శ్రీ రంగనాథ స్వామి దేవస్థానంలో శ్రీనివాస మాస కల్యాణ మహోత్సవం.',
        videoUrl: 'https://www.instagram.com/reel/Dd5pa2mBz7V/',
        thumbnailUrl: '/media/photos/divya_kalyanotsavam.svg',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/Dd5pa2mBz7V/',
        category: 'SPECIAL_OCCASIONS',
        sourceType: 'OFFICIAL_INSTAGRAM',
        duration: 90,
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 1,
      },
      {
        title: 'Om Namo Venkatesaya Namaha - Temple Darshan',
        titleTe: 'ఓం నమో వేంకటేశాయ నమః - ఆలయ దర్శనం',
        caption: 'Divine sanctum darshan and spiritual atmosphere at Yamnampet, Ghatkesar.',
        captionTe: 'గర్భగుడి దర్శనం మరియు భక్తుల ప్రార్థనలు.',
        videoUrl: 'https://www.instagram.com/reel/Dd0a0tpBWbJ/',
        thumbnailUrl: '/media/photos/gopuram_sanctum.svg',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/Dd0a0tpBWbJ/',
        category: 'TEMPLE',
        sourceType: 'OFFICIAL_INSTAGRAM',
        duration: 60,
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 2,
      },
      {
        title: 'Swami Vari Pallaki Seva Procession',
        titleTe: 'స్వామి వారి పల్లకీ సేవ ఊరేగింపు',
        caption: 'Watching the Lord of the Universe sway gracefully in the divine Pallaki procession is pure bliss.',
        captionTe: 'పల్లకీలో స్వామివారి దివ్య ఊరేగింపు.',
        videoUrl: 'https://www.instagram.com/reel/DcoTcuwhpFe/',
        thumbnailUrl: '/media/photos/garuda_vahana_utsavam.svg',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/DcoTcuwhpFe/',
        category: 'SEVAS',
        sourceType: 'OFFICIAL_INSTAGRAM',
        duration: 75,
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 3,
      },
      {
        title: 'Timeless Temple Architecture & Cinematic Darshan',
        titleTe: 'ఆలయ ప్రాచీన వైభవం & దివ్య దర్శనం',
        caption: 'Capturing the timeless beauty and architecture of Sri Ranganatha Swamy Temple, Ghatkesar, Hyderabad.',
        captionTe: 'ఘట్కేసర్ శ్రీ రంగనాథ స్వామి ఆలయ దివ్య శిల్పకళా వైభవం.',
        videoUrl: 'https://www.instagram.com/reel/Da-oq4Ohpqf/',
        thumbnailUrl: '/media/photos/temple_complex_prakaaram.svg',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/Da-oq4Ohpqf/',
        category: 'TEMPLE',
        sourceType: 'OFFICIAL_INSTAGRAM',
        duration: 120,
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 4,
      },
      {
        title: 'Sri Krishnashtami Divine Celebrations',
        titleTe: 'శ్రీ కృష్ణాష్టమి ఉత్సవాలు',
        caption: 'Festive devotional celebrations and special pooja rituals during Sri Krishnashtami.',
        captionTe: 'శ్రీ కృష్ణాష్టమి సందర్భంగా ప్రత్యేక పూజలు మరియు అలంకారాలు.',
        videoUrl: 'https://www.instagram.com/reel/Dc7ayYZBQax/',
        thumbnailUrl: '/media/photos/vaikunta_uttara_dwara.svg',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/Dc7ayYZBQax/',
        category: 'FESTIVALS',
        sourceType: 'OFFICIAL_INSTAGRAM',
        duration: 80,
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 5,
      },
      {
        title: 'Ananta Padmanabha Swamy Abhishekam',
        titleTe: 'శ్రీ అనంత పద్మనాభ స్వామి అభిషేకం',
        caption: 'Divine Abhishekam performed under the auspicious guidance of Pujya Sri Sri Sri Shiva Nagendra Saraswathi Maha Swamiji of Kashi Peetham.',
        captionTe: 'కాశీ పీఠాధిపతుల సమక్షంలో జరిగిన పవిత్ర అభిషేక మహోత్సవం.',
        videoUrl: 'https://www.instagram.com/reel/DdtdtvvpoBf/',
        thumbnailUrl: '/media/photos/panchaamrutha_abhishekam.svg',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/DdtdtvvpoBf/',
        category: 'SEVAS',
        sourceType: 'OFFICIAL_INSTAGRAM',
        duration: 110,
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 6,
      },
      {
        title: 'Auspicious Mangala Harati to Sri Ranganatha Swamy',
        titleTe: 'శ్రీ రంగనాథ స్వామికి దివ్య మంగళ హారతి',
        caption: 'Pujya Sri Shiva Nagendra Saraswati Swamy offering auspicious Harati to Sri Ranganatha Swamy.',
        captionTe: 'పూజ్య స్వామీజీ వారిచే సమర్పించబడిన మంగళ హారతి.',
        videoUrl: 'https://www.instagram.com/reel/DciKj7VBnRO/',
        thumbnailUrl: '/media/photos/sanctum_deepams.svg',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/DciKj7VBnRO/',
        category: 'DAILY_POOJA',
        sourceType: 'OFFICIAL_INSTAGRAM',
        duration: 65,
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 7,
      },
      {
        title: 'Aerial View & Temple Complex Cinematics',
        titleTe: 'దేవాలయ పరిసరాల వైమానిక దృశ్యం',
        caption: 'Spiritual landscape and peaceful sacred surroundings of the temple at Yamnampet.',
        captionTe: 'యమనంపేట ఆలయ ప్రాంగణం మరియు పరిసరాల దివ్య దృశ్యం.',
        videoUrl: 'https://www.instagram.com/reel/DSxCDr5kvEp/',
        thumbnailUrl: '/media/photos/temple_complex_prakaaram.svg',
        sourceUrl: 'https://www.instagram.com/sriranganadhaswamytemple/reel/DSxCDr5kvEp/',
        category: 'TEMPLE',
        sourceType: 'OFFICIAL_INSTAGRAM',
        duration: 90,
        isApproved: true,
        isPublished: true,
        isFeatured: true,
        displayOrder: 8,
      },
    ]);

    // 10. Sacred Audio (Primary: Om Namo Venkateshaya Chanting by S. J. Jananiy)
    await AudioTrack.insertMany([
      {
        title: 'Om Namo Venkateshaya Chanting',
        titleTe: 'ఓం నమో వేంకటేశాయ భక్తి స్తోత్రం',
        artist: 'S. J. Jananiy',
        description: 'Primary devotional chant by S. J. Jananiy on Spotify (https://open.spotify.com/track/47feCOJj5ApIMSwJhIIEVD)',
        spotifyTrackId: '47feCOJj5ApIMSwJhIIEVD',
        spotifyUrl: 'https://open.spotify.com/track/47feCOJj5ApIMSwJhIIEVD',
        audioUrl: '',
        fallbackAudioUrl: '',
        duration: 215,
        sourceType: 'OFFICIAL_SPOTIFY_EMBED',
        licenseStatus: 'VERIFIED',
        isApproved: true,
        isPublished: true,
        displayOrder: 1,
      },
    ]);

    // 11. Temple Settings
    await TempleSettings.create({
      templeName: 'Sri Ranganatha Swamy Temple',
      templeNameTe: 'శ్రీ రంగనాథ స్వామి దేవాలయం',
      locationName: 'Divya Kshetram',
      locationNameTe: 'దివ్య క్షేత్రం',
      phone: '+91 98765 43210',
      email: 'contact@sriranganadhaswamytemple.org',
      address: 'Sri Ranganatha Swamy Temple Complex, Divya Kshetram',
      latitude: 17.4589,
      longitude: 78.6723,
      openingTime: '05:30',
      closingTime: '20:30',
      isVerified: true,
      socialLinks: {
        instagram: 'https://www.instagram.com/sriranganadhaswamytemple/',
        facebook: 'https://facebook.com',
        youtube: 'https://youtube.com',
      },
    });

    console.log('✅ Database seeded with Official Sri Ranganatha Swamy Temple data successfully!');
    console.log('👤 Admin logins: admin@sriranganadhaswamytemple.org or admin@svtemple.org / admin123');
    console.log('👤 Devotee login: ram@example.com / devotee123');
  } catch (err: any) {
    console.error('❌ Database seed error:', err.message);
  }
}
