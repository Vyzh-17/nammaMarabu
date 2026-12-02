require('dotenv').config();
const { supabaseAdmin, isSupabaseConfigured } = require('../config/supabase');
const { hashCardNumber, maskCardNumber } = require('../services/govIdService');

function storageSampleUrl(bucket, filename) {
  return `${process.env.SUPABASE_URL}/storage/v1/object/public/${bucket}/samples/${filename}`;
}

const SEED_USERS = [
  {
    email: 'admin@artisanconnect.in',
    password: 'Password@123',
    role: 'admin',
    full_name: 'ArtisanConnect Admin',
    phone: '+91 9000000001',
    preferred_language: 'en',
  },
  {
    email: 'customer@artisanconnect.in',
    password: 'Password@123',
    role: 'customer',
    full_name: 'Priya Nair',
    phone: '+91 9810455210',
    preferred_language: 'en',
  },
];

const SEED_ARTISANS = [
  {
    email: 'meenakshi@artisanconnect.in',
    password: 'Password@123',
    full_name: 'Meenakshi Sundaram',
    phone: '+91 9842100101',
    preferred_language: 'ta',
    avatar_url: storageSampleUrl('avatars', 'artisan-potter.jpg'),
    craft_specialization: 'Manamadurai Earthenware & Terracotta Pottery',
    years_of_experience: 24,
    generations_in_craft: 4,
    bio: 'Fourth-generation potter crafting natural cooling clay pots and terracotta lamps along the Vaigai River.',
    story_how_learned: 'Learned wheel-throwing at age 11 beside my grandmother in Manamadurai.',
    story_family_history: 'Four generations of our family have shaped Vaigai riverbank clay.',
    story_traditional_techniques: 'Mineral-rich alluvial clay tempered with fine river sand and fired in traditional open kilns.',
    story_cultural_significance: 'Manamadurai earthen pots are prized across Tamil Nadu for keeping drinking water naturally cool.',
    story_personal_journey: 'Reaching buyers directly online lets our village potters earn fair recognition for hand-thrown work.',
    story_challenges: 'Rising firewood costs and seasonal rains make kiln firing challenging without direct buyer support.',
    village: 'Manamadurai',
    town: 'Manamadurai',
    district: 'Sivaganga',
    state: 'Tamil Nadu',
    pincode: '630606',
    workshop_address: 'Kulalar Street, Near Vaigai River Bank, Manamadurai',
    is_location_public: true,
    latitude: 9.6967,
    longitude: 78.4547,
    card_scheme: 'PAHCHAN',
    card_number: 'PAH-TN-2019-44821',
    products: [
      {
        categorySlug: 'pottery-terracotta',
        original_language: 'ta',
        original_name: 'மனமதுரை கையால் செய்யப்பட்ட குளிர் மண் பானை',
        original_description: 'வைகை ஆற்றங்கரை இயற்கை களிமண்ணால் கையால் செய்யப்பட்ட பாரம்பரிய தண்ணீர் பானை.',
        translated_name: 'Manamadurai Handmade Cooling Clay Water Pot',
        translated_description:
          'Traditional drinking water pot hand-thrown from mineral-rich Vaigai riverbank clay. Naturally cools water in summer.',
        price: 650,
        stock_quantity: 14,
        dimensions: '12 inch height · 6L',
        material: 'Vaigai River Terracotta Clay',
        image_url: storageSampleUrl('product-images', 'pottery-pot.jpg'),
      },
      {
        categorySlug: 'pottery-terracotta',
        original_language: 'ta',
        original_name: 'சுடுமண் பாரம்பரிய கார்த்திகை விளக்கு ஜோடி',
        original_description: 'கோவில் மற்றும் வீட்டு அலங்காரத்திற்கு இயற்கை சுடுமண்ணால் செய்யப்பட்ட விளக்கு.',
        translated_name: 'Handcrafted Terracotta Festival Oil Lamp Set',
        translated_description:
          'Artisanal fired terracotta oil lamps shaped by hand for festive lighting and serene home decor.',
        price: 420,
        stock_quantity: 20,
        dimensions: '6 inch diameter',
        material: 'Fired Terracotta Clay',
        image_url: storageSampleUrl('product-images', 'pottery-lamps.jpg'),
      },
    ],
  },
  {
    email: 'ananya@artisanconnect.in',
    password: 'Password@123',
    full_name: 'Ananya Das',
    phone: '+91 9830100103',
    preferred_language: 'bn',
    avatar_url: storageSampleUrl('avatars', 'artisan-weaver.jpg'),
    craft_specialization: 'Shantiniketan Kantha Stitch & Handloom Silk',
    years_of_experience: 18,
    generations_in_craft: 3,
    bio: 'Leads a 12-woman rural weaving and embroidery collective near Bolpur.',
    story_how_learned: 'Learned running-stitch Kantha motifs from my mother during monsoon afternoons in Birbhum.',
    story_family_history: 'Three generations of women preserving narrative folk embroidery on Tussar silk.',
    story_traditional_techniques: 'Handspun Tussar silk dyed with natural botanicals and embroidered stitch-by-stitch by hand.',
    story_cultural_significance: 'Each Kantha saree tells rural folklore, nature motifs, and community stories.',
    story_personal_journey: 'Built a cooperative helping rural women earn dignified livelihoods from home.',
    story_challenges: 'Middlemen often underprice months of hand-embroidery work.',
    village: 'Goalpara',
    town: 'Bolpur',
    district: 'Birbhum',
    state: 'West Bengal',
    pincode: '731204',
    workshop_address: 'Goalpara Weaver Collective, Near Kopai River, Bolpur',
    is_location_public: true,
    latitude: 23.6815,
    longitude: 87.685,
    card_scheme: 'INDIA_HANDLOOM',
    card_number: 'HL-WB-2020-77310',
    products: [
      {
        categorySlug: 'handloom-textiles',
        original_language: 'bn',
        original_name: 'শান্তিনিকেতন হাতে বোনা তসর সিল্ক নকশিকাঁথা শাড়ি',
        original_description: 'খাঁটি তসর সিল্কের উপর গ্রামের মহিলা কারিগরদের সূক্ষ্ম হাতের নকশিকাঁথা সেলাই।',
        translated_name: 'Shantiniketan Handwoven Tussar Silk Kantha Saree',
        translated_description:
          'Pure handloom Tussar silk saree adorned with intricate hand-embroidered Kantha motifs crafted by Birbhum women artisans.',
        price: 4800,
        stock_quantity: 5,
        dimensions: '5.5m Saree + 0.9m Blouse',
        material: 'Pure Tussar Silk',
        image_url: storageSampleUrl('product-images', 'textiles-kantha.jpg'),
      },
    ],
  },
  {
    email: 'kareem@artisanconnect.in',
    password: 'Password@123',
    full_name: 'Abdul Kareem Khatri',
    phone: '+91 9825100104',
    preferred_language: 'gu',
    avatar_url: storageSampleUrl('avatars', 'textiles-ajrakh.jpg'),
    craft_specialization: 'Ajrakh Natural-Dye Hand Block Printing',
    years_of_experience: 27,
    generations_in_craft: 7,
    bio: 'Seventh-generation Ajrakh printer working with natural indigo and madder root dyes in Kutch.',
    story_how_learned: 'Started carving and aligning teak wood blocks in Ajrakhpur at age 14.',
    story_family_history: 'Seven generations practicing the 16-step Ajrakh resist-dyeing tradition.',
    story_traditional_techniques: 'Hand-carved teak blocks, natural indigo vats, pomegranate rind, and river-water washing.',
    story_cultural_significance: 'Geometric star motifs symbolize harmony between sky, earth, and desert craft.',
    story_personal_journey: 'Preserving zero-chemical natural dyeing amidst synthetic fast-fashion pressures.',
    story_challenges: 'Water scarcity and longer curing cycles required for authentic organic dyes.',
    village: 'Ajrakhpur',
    town: 'Bhuj',
    district: 'Kachchh',
    state: 'Gujarat',
    pincode: '370105',
    workshop_address: 'Khatri Block Print Yard, Ajrakhpur, Bhuj',
    is_location_public: true,
    latitude: 23.225,
    longitude: 69.756,
    card_scheme: 'PAHCHAN',
    card_number: 'PAH-GJ-2017-33902',
    products: [
      {
        categorySlug: 'handloom-textiles',
        original_language: 'gu',
        original_name: 'કચ્છ અજરખ કુદરતી નીલ રંગ હાથ બ્લોક પ્રિન્ટ દુપટ્ટો',
        original_description: 'શુદ્ધ સુતરાઉ કાપડ પર કુદરતી નીલ અને દાડમના રંગોથી હાથ બ્લોક પ્રિન્ટ દુપટ્ટો.',
        translated_name: 'Kutch Ajrakh Natural Indigo Hand Block-Printed Dupatta',
        translated_description:
          'Breathable handloom cotton dupatta printed with hand-carved wooden blocks using natural indigo and madder dyes.',
        price: 1650,
        stock_quantity: 12,
        dimensions: '2.5m x 0.95m',
        material: 'Handloom Cotton & Natural Indigo',
        image_url: storageSampleUrl('product-images', 'textiles-ajrakh.jpg'),
      },
    ],
  },
  {
    email: 'venkatesh@artisanconnect.in',
    password: 'Password@123',
    full_name: 'Venkateswara Rao',
    phone: '+91 9848100105',
    preferred_language: 'te',
    avatar_url: storageSampleUrl('avatars', 'woodcraft-etikoppaka.jpg'),
    craft_specialization: 'Etikoppaka Lacquer Wooden Toys',
    years_of_experience: 22,
    generations_in_craft: 4,
    bio: 'Turns Ankudu softwood on a lathe and finishes toys with non-toxic vegetable lacquer dyes.',
    story_how_learned: 'Learned woodturning and natural lac blending from my father along the Varaha River.',
    story_family_history: 'Four generations of GI-tagged Etikoppaka wooden toy makers.',
    story_traditional_techniques: 'Sustainable Ankudu softwood colored with turmeric, indigo, and natural shellac.',
    story_cultural_significance: 'Child-safe, zero-plastic heritage toys celebrating rural festivals.',
    story_personal_journey: 'Introducing Etikoppaka craft directly to parents and collectors nationwide.',
    story_challenges: 'Competition from cheap imported plastic toys.',
    village: 'Etikoppaka',
    town: 'Yelamanchili',
    district: 'Anakapalli',
    state: 'Andhra Pradesh',
    pincode: '531082',
    workshop_address: 'Varaha River Craft Lane, Etikoppaka',
    is_location_public: true,
    latitude: 17.502,
    longitude: 82.739,
    card_scheme: 'PAHCHAN',
    card_number: 'PAH-AP-2021-58204',
    products: [
      {
        categorySlug: 'woodcraft-toys',
        original_language: 'te',
        original_name: 'ఏటికొప్పాక సహజ లక్క రంగుల చెక్క బొమ్మల సెట్',
        original_description: 'మెత్తని అంకుడు చెక్కతో సహజ కూరగాయల లక్క రంగులతో చేసిన చెక్క బొమ్మలు.',
        translated_name: 'Etikoppaka Natural-Lacquer Wooden Heritage Toy Set',
        translated_description:
          'Hand-turned Ankudu softwood toy set finished with child-safe vegetable dyes and natural shellac lacquer.',
        price: 950,
        stock_quantity: 15,
        dimensions: 'Set of 5 figurines',
        material: 'Ankudu Softwood & Natural Lac',
        image_url: storageSampleUrl('product-images', 'woodcraft-etikoppaka.jpg'),
      },
    ],
  },
  {
    email: 'lakshmi@artisanconnect.in',
    password: 'Password@123',
    full_name: 'Lakshmi Devi',
    phone: '+91 9425100107',
    preferred_language: 'hi',
    avatar_url: storageSampleUrl('avatars', 'jewellery-dhokra.jpg'),
    craft_specialization: 'Bastar Dhokra Bell Metal & Tribal Jewellery',
    years_of_experience: 19,
    generations_in_craft: 3,
    bio: 'Practices ancient lost-wax Dhokra casting using beeswax and bell metal.',
    story_how_learned: 'Learned delicate beeswax thread coiling in Kondagaon Shilpgram.',
    story_family_history: 'Three generations casting heirloom tribal jewellery in Bastar.',
    story_traditional_techniques: 'Lost-wax casting where each clay mold is broken after pouring molten brass, making every piece one-of-a-kind.',
    story_cultural_significance: 'Reflects Bastar tribal heritage and forest motifs.',
    story_personal_journey: 'Sharing indigenous metalcraft directly with customers globally.',
    story_challenges: 'Physically demanding furnace work and fluctuating brass prices.',
    village: 'Kondagaon',
    town: 'Kondagaon',
    district: 'Kondagaon',
    state: 'Chhattisgarh',
    pincode: '494226',
    workshop_address: 'Bhelwapadar Shilpgram, Kondagaon',
    is_location_public: true,
    latitude: 19.591,
    longitude: 81.663,
    card_scheme: 'PAHCHAN',
    card_number: 'PAH-CG-2020-62109',
    products: [
      {
        categorySlug: 'tribal-jewellery',
        original_language: 'hi',
        original_name: 'बस्तर ढोकरा हस्तनिर्मित आदिवासी कांस्य आभूषण',
        original_description: 'मधुमक्खी के मोम और कांसे की पारंपरिक ढोकरा विधि से हाथ से बना आभूषण।',
        translated_name: 'Bastar Dhokra Lost-Wax Tribal Bell-Metal Jewellery',
        translated_description:
          'One-of-a-kind tribal ornament hand-cast using the ancient beeswax Dhokra lost-wax brass method.',
        price: 1350,
        stock_quantity: 8,
        dimensions: 'Hand-cast pair',
        material: 'Bell Metal (Brass-Bronze Alloy)',
        image_url: storageSampleUrl('product-images', 'jewellery-dhokra.jpg'),
      },
    ],
  },
  {
    email: 'rukmini@artisanconnect.in',
    password: 'Password@123',
    full_name: 'Rukminiamma N',
    phone: '+91 9447100108',
    preferred_language: 'ml',
    avatar_url: storageSampleUrl('avatars', 'metalcraft-aranmula.jpg'),
    craft_specialization: 'Aranmula Bell-Metal Mirrors & Bamboo Craft',
    years_of_experience: 29,
    generations_in_craft: 4,
    bio: 'Crafts sacred Aranmula Kannadi metal-alloy mirrors and handwoven bamboo baskets.',
    story_how_learned: 'Trained under temple metalworkers in Pathanamthitta for over two decades.',
    story_family_history: 'Four generations keeping the secret Aranmula speculum alloy alive.',
    story_traditional_techniques: 'Copper-tin alloy cast and hand-polished for days with velvet cloth and natural oils.',
    story_cultural_significance: 'Regarded as an auspicious Kerala heritage heirloom with distortion-free front-surface reflection.',
    story_personal_journey: 'Connecting traditional Kerala workshops with global craft patrons.',
    story_challenges: 'Intensive manual polishing hours per mirror.',
    village: 'Aranmula',
    town: 'Kozhencherry',
    district: 'Pathanamthitta',
    state: 'Kerala',
    pincode: '689533',
    workshop_address: 'Temple West Nada Craft Lane, Aranmula',
    is_location_public: true,
    latitude: 9.3274,
    longitude: 76.6889,
    card_scheme: 'KVIC',
    card_number: 'KVIC-KL-30491',
    products: [
      {
        categorySlug: 'bell-metal-brass',
        original_language: 'ml',
        original_name: 'ആറന്മുള പരമ്പരാഗത ഓട് കണ്ണാടി',
        original_description: 'ചെമ്പ്-വെളുത്തീയം ലോഹക്കൂട്ടിൽ കൈകൊണ്ട് മിനുക്കിയെടുത്ത പാരമ്പര്യ ആറന്മുള കണ്ണാടി.',
        translated_name: 'Aranmula Kannadi Hand-Polished Bell-Metal Mirror',
        translated_description:
          'GI-heritage metal mirror crafted without glass using a traditional copper-tin alloy, hand-polished to a flawless shine.',
        price: 3400,
        stock_quantity: 4,
        dimensions: '6.5 inch height',
        material: 'Copper-Tin Speculum Alloy & Brass',
        image_url: storageSampleUrl('product-images', 'metalcraft-aranmula.jpg'),
      },
      {
        categorySlug: 'bamboo-cane',
        original_language: 'ml',
        original_name: 'പരമ്പരാഗത കൈകൊണ്ട് നെയ്ത മുള കൂട',
        original_description: 'പ്രകൃതിദത്ത മുളയും ചൂരലും ഉപയോഗിച്ച് കൈകൊണ്ട് നെയ്തെടുത്ത പരിസ്ഥിതി സൗഹൃദ കൂട.',
        translated_name: 'Handwoven Natural Bamboo & Cane Utility Basket',
        translated_description:
          'Eco-friendly storage and fruit basket handwoven from seasoned Kerala bamboo and cane strips.',
        price: 540,
        stock_quantity: 18,
        dimensions: '11 inch diameter x 7 inch',
        material: 'Seasoned Bamboo & Cane',
        image_url: storageSampleUrl('product-images', 'bamboo-basket.jpg'),
      },
    ],
  },
];

async function ensureUser({ email, password, role, full_name, phone, preferred_language, avatar_url = '' }) {
  const { data: listData } = await supabaseAdmin.auth.admin.listUsers({ perPage: 200 });
  const existing = (listData?.users || []).find((u) => u.email?.toLowerCase() === email.toLowerCase());

  let userId;
  if (existing) {
    userId = existing.id;
  } else {
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role, full_name, phone, preferred_language },
    });
    if (error) throw new Error(`Create user ${email}: ${error.message}`);
    userId = created.user.id;
  }

  await supabaseAdmin.from('profiles').upsert({
    id: userId,
    role,
    full_name,
    email,
    phone,
    preferred_language,
    avatar_url,
    account_status: 'active',
  });

  return userId;
}

async function seed() {
  if (!isSupabaseConfigured()) {
    console.error('Supabase is not configured in .env');
    process.exit(1);
  }

  const { data: cats } = await supabaseAdmin.from('categories').select('id, slug');
  const catMap = Object.fromEntries((cats || []).map((c) => [c.slug, c.id]));

  for (const u of SEED_USERS) {
    await ensureUser(u);
  }

  let seededProducts = 0;
  for (const art of SEED_ARTISANS) {
    const userId = await ensureUser({
      email: art.email,
      password: art.password,
      role: 'artisan',
      full_name: art.full_name,
      phone: art.phone,
      preferred_language: art.preferred_language,
      avatar_url: art.avatar_url,
    });

    const { data: existingAp } = await supabaseAdmin
      .from('artisan_profiles')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    let artisanId = existingAp?.id;
    if (!artisanId) {
      const { data: insertedAp, error: apErr } = await supabaseAdmin
        .from('artisan_profiles')
        .insert({
          user_id: userId,
          craft_specialization: art.craft_specialization,
          years_of_experience: art.years_of_experience,
          generations_in_craft: art.generations_in_craft,
          bio: art.bio,
          story_how_learned: art.story_how_learned,
          story_family_history: art.story_family_history,
          story_traditional_techniques: art.story_traditional_techniques,
          story_cultural_significance: art.story_cultural_significance,
          story_personal_journey: art.story_personal_journey,
          story_challenges: art.story_challenges,
          village: art.village,
          town: art.town,
          district: art.district,
          state: art.state,
          pincode: art.pincode,
          workshop_address: art.workshop_address,
          is_location_public: art.is_location_public,
          latitude: art.latitude,
          longitude: art.longitude,
          verification_status: 'verified',
        })
        .select('id')
        .single();
      if (apErr) throw new Error(`Artisan profile ${art.email}: ${apErr.message}`);
      artisanId = insertedAp.id;

      await supabaseAdmin.from('artisan_verifications').insert({
        artisan_id: artisanId,
        card_scheme: art.card_scheme,
        card_number_masked: maskCardNumber(art.card_number),
        card_number_hash: hashCardNumber(art.card_number),
        status: 'verified',
        admin_notes: 'Verified government artisan credential.',
        reviewed_at: new Date().toISOString(),
      });
    }

    const { data: existingProds } = await supabaseAdmin
      .from('products')
      .select('id')
      .eq('artisan_id', artisanId);

    if ((existingProds || []).length === 0) {
      for (const p of art.products) {
        const { data: prod, error: pErr } = await supabaseAdmin
          .from('products')
          .insert({
            artisan_id: artisanId,
            category_id: catMap[p.categorySlug] || null,
            original_language: p.original_language,
            original_name: p.original_name,
            original_description: p.original_description,
            translated_name: p.translated_name,
            translated_description: p.translated_description,
            translation_reviewed: true,
            price: p.price,
            stock_quantity: p.stock_quantity,
            dimensions: p.dimensions,
            material: p.material,
            is_available: true,
            is_published: true,
            moderation_status: 'approved',
          })
          .select('id')
          .single();
        if (pErr) throw new Error(`Product ${p.translated_name}: ${pErr.message}`);

        await supabaseAdmin.from('product_images').insert({
          product_id: prod.id,
          image_url: p.image_url,
          is_primary: true,
          display_order: 0,
        });
        seededProducts += 1;
      }
    }
  }

  console.log(`Supabase seeded! Users: Admin + Customer + ${SEED_ARTISANS.length} Verified Artisans, new products added: ${seededProducts}`);
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
