/* ==========================================================================
   THE HUSSAIN — Unified Editable Site Configuration (Single Source of Truth)
   When you export "site-data.js" from admin.html and replace this file,
   every visitor across all devices sees your updated design and content.
   ========================================================================== */

window.HUSSAIN_SITE_DATA = {
  version: 1,
  theme: {
    preset: 'temple-green',
    fontPair: 'playfair-dm',
    radiusScale: 1,
    spacingScale: 1,
    colors: {
      green950: '#042516',
      green900: '#073822',
      green800: '#0d4f30',
      maroon950: '#3d060e',
      maroon800: '#720f1e',
      maroon700: '#8c1727',
      gold300: '#f2d57b',
      gold400: '#dfb348',
      gold500: '#c5932b',
      cream50: '#fffdf7',
      cream100: '#fbf5e7',
      cream200: '#f2e5c9',
      ink900: '#2b1d14',
      ink500: '#6f5c4a',
      whatsapp: '#188649'
    },
    customCss: ''
  },
  brand: {
    prefix: 'THE',
    name: 'HUSSAIN',
    tagline: 'Premium Food, Catering & Event Management',
    announcement: 'Premium Catering • Tents • Weddings • Events • Stage & Decoration',
    locationShort: 'Mudinepalli, Andhra Pradesh – 521325',
    logoUrl: 'images/logo-emblem.webp',
    logoFallbackUrl: 'images/logo-emblem.png',
    faviconUrl: 'images/favicon.png',
    owner1Name: 'Subhani',
    owner1Phone: '96424 25999',
    owner1Digits: '919642425999',
    owner2Name: 'Shannu',
    owner2Phone: '90525 97777',
    owner2Digits: '919052597777',
    email: '',
    whatsappGreeting: 'Namaskaram! I would like to enquire about The Hussain event and catering services.',
    showFloatingWhatsapp: true
  },
  layout: {
    order: ['hero', 'ribbon', 'about', 'stats', 'services', 'packages', 'gallery', 'contact', 'map'],
    visible: {
      topStrip: true,
      hero: true,
      ribbon: true,
      about: true,
      stats: true,
      services: true,
      menuBar: true,
      packages: true,
      gallery: true,
      contact: true,
      map: true,
      footer: true
    }
  },
  hero: {
    eyebrow: 'Welcome To',
    kicker: 'THE',
    title: 'HUSSAIN',
    subtitle: 'Premium Food, Catering & Event Management',
    copy: 'Authentic Andhra & South Indian catering and complete event arrangements with warmth, taste, and tradition — proudly rooted in Mudinepalli.',
    primaryBtnText: 'Book Your Event',
    primaryBtnHref: '#contact',
    secondaryBtnText: 'Explore Services',
    secondaryBtnHref: '#services',
    footNote: 'Weddings · Receptions · Family Functions · Celebrations',
    image: 'images/south-indian-mandap.webp',
    imageAlt: 'Traditional South Indian wedding mandapam decorated with golden pillars, banana trees, marigold and jasmine garlands'
  },
  about: {
    label: 'About Us',
    heading: 'Your Trusted Partner for Memorable Events',
    highlight: 'Memorable Events',
    body: 'The Hussain brings together delicious Andhra, South Indian & Hyderabadi catering, traditional hospitality, and complete event arrangements for weddings, parties, and family occasions across Andhra Pradesh.',
    badgeText: 'Taste of Tradition',
    mainImage: 'images/banana-leaf-feast.webp',
    sideImage1: 'images/catering-banquet.webp',
    sideImage2: 'images/shamiana-tent.webp',
    values: [
      { icon: 'i-cloche', text: 'Authentic South Indian Food' },
      { icon: 'i-users', text: 'Experienced Team' },
      { icon: 'i-shield', text: 'Hygienic & Quality Service' }
    ]
  },
  stats: [
    { icon: 'i-cal', value: '500+', label: 'Events Completed' },
    { icon: 'i-users', value: '10,000+', label: 'Guests Served' },
    { icon: 'i-star', value: '4.9/5', label: 'Customer Rating' },
    { icon: 'i-award', value: '10+', label: 'Years of Experience' },
    { icon: 'i-pin', value: 'Mudinepalli', label: 'Andhra Pradesh – 521325' }
  ],
  servicesSection: {
    label: 'Our Services',
    heading: 'Complete Event Solutions Under One Roof',
    highlight: 'Under One Roof',
    subtitle: 'From traditional family ceremonies to grand weddings, we coordinate every detail with care.',
    ctaText: 'Enquire now →',
    menuBarTitle: 'Explore Our Sample Veg & Non-Veg Menu Card',
    menuBarSub: 'Open a printable Andhra, South Indian & Hyderabadi menu sheet or share it on WhatsApp with family.',
    menuBarBtn: 'View Sample Menu Card'
  },
  services: [
    {
      icon: 'i-tent',
      title: 'Tents & Shamianas',
      description: 'Traditional and modern waterproof tent setups with lighting and seating for every gathering size.',
      image: 'images/shamiana-tent.webp'
    },
    {
      icon: 'i-cloche',
      title: 'Catering Services',
      description: 'Andhra, South Indian, Hyderabadi & multi-cuisine Veg and Non-Veg menus served hot and fresh.',
      image: 'images/banana-leaf-feast.webp'
    },
    {
      icon: 'i-rings',
      title: 'Wedding Events',
      description: 'Complete Muhurtham, Nikah, Christian wedding & reception arrangements with warm hospitality.',
      image: 'images/south-indian-mandap.webp'
    },
    {
      icon: 'i-sparkles',
      title: 'Party Events',
      description: 'Memorable setups for engagements, birthdays, anniversaries, and joyful family functions.',
      image: 'images/party-gala.webp'
    },
    {
      icon: 'i-stage',
      title: 'Stage & Decoration',
      description: 'Custom floral arches, marigold & jasmine backdrops, lighting, and carved couple seating.',
      image: 'images/wedding-stage.webp'
    }
  ],
  packagesSection: {
    label: 'Celebration Options',
    heading: 'Our Event Packages',
    highlight: 'Packages',
    subtitle: 'Flexible starting points tailored to your guest count, venue, and preferred Andhra & South Indian menu.',
    note: 'Final package inclusions and pricing are customized directly after discussing your guest count and menu.'
  },
  packages: [
    {
      name: 'Classic Package',
      priceLabel: 'Custom Quote',
      btnText: 'Request Classic Quote',
      btnStyle: 'btn--green',
      eventType: 'Family Function',
      featured: false,
      ribbon: '',
      features: [
        'Tents, shamiana & guest seating',
        'Standard South Indian catering',
        'Basic floral stage decoration',
        'On-day event coordination'
      ]
    },
    {
      name: 'Premium Package',
      priceLabel: 'Custom Quote',
      btnText: 'Request Premium Quote',
      btnStyle: 'btn--gold',
      eventType: 'Wedding',
      featured: true,
      ribbon: 'Most Popular',
      features: [
        'Premium draped tents & shamianas',
        'Custom Veg & Non-Veg multi-cuisine feast',
        'Designer floral stage & lighting',
        'Live dosa, tandoor & sweet counters',
        'Dedicated owner supervision'
      ]
    },
    {
      name: 'Grand Package',
      priceLabel: 'Custom Quote',
      btnText: 'Request Grand Quote',
      btnStyle: 'btn--maroon',
      eventType: 'Wedding',
      featured: false,
      ribbon: '',
      features: [
        'Grand mandap & multi-peak pavilions',
        'Full banquet catering & VIP hospitality',
        'Signature stage, arches & venue styling',
        'End-to-end multi-day management'
      ]
    }
  ],
  gallerySection: {
    label: 'Event Gallery',
    heading: 'Glimpses of Our Celebrations',
    highlight: 'Celebrations',
    subtitle: 'Scroll through our setups, stages, shamianas, and signature feasts. Click any photo to enlarge.'
  },
  gallery: [
    { title: 'South Indian Wedding Mandap', label: 'Wedding Mandap', image: 'images/south-indian-mandap.webp', alt: 'South Indian wedding mandap with banana leaves and marigold garlands' },
    { title: 'Authentic Banana Leaf Feast', label: 'Banana Leaf Feast', image: 'images/banana-leaf-feast.webp', alt: 'South Indian festive banana leaf meal' },
    { title: 'Evening Shamiana Tent', label: 'Tent & Shamiana', image: 'images/shamiana-tent.webp', alt: 'Outdoor wedding shamiana tent lit at dusk' },
    { title: 'Handi Dum Biryani', label: 'Dum Biryani', image: 'images/signature-biryani.webp', alt: 'Andhra and Hyderabadi Dum Biryani in hammered copper handi' },
    { title: 'Floral Stage Decoration', label: 'Stage Decoration', image: 'images/wedding-stage.webp', alt: 'Grand maroon and gold floral reception stage' },
    { title: 'Festive Mithai & Desserts', label: 'Mithai & Desserts', image: 'images/festive-desserts.webp', alt: 'Double Ka Meetha, Gulab Jamun and Badam Kheer' }
  ],
  menuCard: {
    title: 'The Hussain — Sample Menu',
    subtitle: 'Premium Food, Catering & Event Management',
    categories: [
      {
        title: 'Biryani & Traditional Rice',
        items: [
          'Hyderabadi Mutton Dum Biryani',
          'Andhra Chicken Dum Biryani',
          'Natu Kodi / Fry Piece Pulav',
          'Zafrani Veg Dum Biryani',
          'Baghara Rice & Temple Pulihora'
        ]
      },
      {
        title: 'Starters & Live Counters',
        items: [
          'Apollo Fish & Loose Prawns',
          'Chicken Malai & Angara Kebab',
          'Paneer Zafrani Tikka & Crispy Corn',
          'Live Dosa, Pesarattu & Tiffin Bar',
          'Live Tandoor & Chaat Bazaar'
        ]
      },
      {
        title: 'Andhra & South Indian Curries',
        items: [
          'Gongura Mutton / Chicken',
          'Gutti Vankaya & Baghara Baingan',
          'Andhra Pappu, Sambar & Rasam',
          'Paneer Butter Masala & Dal Tadka',
          'Rumali Roti, Butter Naan & Poori'
        ]
      },
      {
        title: 'Desserts & Welcome Drinks',
        items: [
          'Double Ka Meetha (Shahi Tukda)',
          'Khubani Ka Meetha & Cream',
          'Hot Gulab Jamun & Gajar Halwa',
          'Badam Kheer & Sweet Paan',
          'Mint Mojito, Badam Milk & Irani Chai'
        ]
      }
    ]
  },
  contact: {
    promiseLabel: 'Our Promise',
    promiseHeading: 'Warm Andhra Hospitality',
    promiseHighlight: 'Hospitality',
    promiseImage: 'images/hospitality-line.webp',
    promiseSub: 'Proprietors · Mudinepalli, Andhra Pradesh – 521325',
    quote: '“Every wedding and family gathering deserves genuine care, fresh ingredients, spotless setups, and timely service.”',
    promisePoints: [
      'Clear planning & honest custom quotations',
      'Dedicated Veg & Non-Veg cooking care',
      'Personal supervision from setup to final guest'
    ],
    formTitle: 'Plan Your Event',
    formSubtitle: 'Tell us about your celebration and we’ll respond right away on WhatsApp.'
  },
  map: {
    title: 'Serving Mudinepalli & Nearby Towns',
    subtitle: 'Based in Mudinepalli, Andhra Pradesh – 521325. Our team travels across nearby Krishna & Eluru districts for weddings and events.',
    query: 'Mudinepalli, Andhra Pradesh 521325',
    buttonText: 'Open in Google Maps',
    areas: ['Mudinepalli', 'Gudivada', 'Kaikaluru', 'Eluru', 'Bhimavaram', 'Machilipatnam', 'Vijayawada']
  },
  muhurtham: {
    bookedDates: [],
    customDates: []
  },
  footer: {
    about: 'South Indian & Andhra hospitality for life’s special occasions.',
    copyright: 'The Hussain — Premium Food, Catering & Event Management. All Rights Reserved.',
    instagram: '',
    facebook: '',
    youtube: ''
  }
};
