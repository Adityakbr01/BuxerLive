import News from '@/modules/news/news.model'
import Poll from '@/modules/polls/polls.model'
import User from '@/modules/user/user.model'
import { logger } from '@/utils/logger'

const SEED_NEWS = [
  {
    title: 'Major Road Accident on Buxar-Patna Highway: 5 Injured',
    titleHindi: 'बक्सर-पटना हाईवे पर भीषण सड़क दुर्घटना, 5 लोग घायल',
    slug: 'major-road-accident-buxar-patna-highway-5-injured',
    summary:
      'Five people were injured after a collision between an SUV and a truck on the Buxar-Patna Highway.',
    summaryHindi: 'बक्सर-पटना हाईवे पर एसयूवी और ट्रक की टक्कर में पांच लोग घायल हो गए।',
    content:
      'A major road accident occurred on the Buxar-Patna Highway near Barampur on Friday evening. According to police officials, an SUV collided with a transport truck. Five passengers sustained injuries and were rushed to a nearby hospital. Police reached the spot and launched an investigation into the incident.',
    contentHindi:
      'शुक्रवार शाम बरामपुर के पास बक्सर-पटना हाईवे पर एक बड़ा सड़क हादसा हुआ। पुलिस के अनुसार एक एसयूवी और मालवाहक ट्रक की टक्कर हो गई। इस दुर्घटना में पांच लोग घायल हो गए जिन्हें तुरंत नजदीकी अस्पताल में भर्ती कराया गया। पुलिस मौके पर पहुंचकर मामले की जांच कर रही है।',
    category: 'accident',
    subcategory: 'road-safety',
    location: { district: 'Buxar', area: 'Barampur' },
    tags: ['bihar', 'buxar', 'barampur', 'road-safety', 'accident', 'traffic'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=800',
      publicId: 'road_accident_buxar',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: true,
    isFeatured: false,
    isTrending: false,
    views: 920,
    uniqueViews: 850,
    shares: 42,
    likes: 110,
    saves: 15,
    comments: 3,
    readTime: 2,
    trendScore: 40,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 30 * 60 * 1000),
  },
  {
    title: 'Scooter Rider Killed in Collision on Buxar-Itarhi Road',
    titleHindi: 'बक्सर-इटाढ़ी रोड पर स्कूटी सवार की दर्दनाक मौत',
    slug: 'scooter-rider-killed-collision-buxar-itarhi-road',
    summary:
      'A scooter rider died and another was injured after a truck rammed their vehicle on the Buxar-Itarhi main road.',
    summaryHindi:
      'बक्सर-इटाढ़ी मुख्य मार्ग पर ट्रक की टक्कर से स्कूटी सवार एक युवक की मौत हो गई, जबकि दूसरा घायल हो गया।',
    content:
      'A tragic road accident took place on the Buxar-Itarhi main road near Kashipuri Mor late Saturday night. A speeding truck hit a scooter from behind, causing both riders to fall on the road. One young man died on the spot due to severe head injuries, while the other suffered multiple fractures and was taken to the district hospital. The truck driver fled the scene and police have started efforts to trace him.',
    contentHindi:
      'शनिवार देर रात बक्सर-इटाढ़ी मुख्य मार्ग पर काशीपुरी मोड़ के पास एक दर्दनाक सड़क हादसा हो गया। तेज रफ्तार ट्रक ने पीछे से स्कूटी को टक्कर मार दी, जिससे उस पर सवार दोनों युवक सड़क पर गिर पड़े। गंभीर सिर की चोट लगने से एक युवक की मौके पर ही मौत हो गई, जबकि दूसरे को कई जगह चोटें आईं और उसे जिला अस्पताल भेजा गया। हादसे के बाद ट्रक चालक फरार हो गया, जिसकी तलाश पुलिस कर रही है।',
    category: 'accident',
    subcategory: 'road-safety',
    location: { district: 'Buxar', area: 'Kashipuri Mor' },
    tags: ['bihar', 'buxar', 'itarhi', 'kashipuri-mor', 'road-safety', 'accident'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1510736769521-207ed85c7270?w=800',
      publicId: 'road_accident_scooter_truck',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: true,
    isFeatured: false,
    isTrending: false,
    views: 1200,
    uniqueViews: 1050,
    shares: 85,
    likes: 230,
    saves: 30,
    comments: 15,
    readTime: 3,
    trendScore: 55,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
  },
  {
    title: 'School Bus and Auto Rickshaw Collide in Ara, 7 Students Injured',
    titleHindi: 'आरा में स्कूल बस और ऑटो की टक्कर, 7 छात्र घायल',
    slug: 'school-bus-auto-rickshaw-collide-ara-7-students-injured',
    summary:
      'Seven school students were injured after a school bus collided with an auto rickshaw near Shahpur on the Patna-Buxar Highway.',
    summaryHindi:
      'पटना-बक्सर हाईवे पर शाहपुर के पास स्कूल बस और ऑटो रिक्शा की टक्कर में सात छात्र घायल हो गए।',
    content:
      'On Monday morning, a school bus carrying students from Ara town collided with an auto rickshaw near Shahpur underpass on the Patna-Buxar Highway. The collision occurred when the auto tried to overtake a truck and came in front of the bus. Seven students and the auto driver suffered minor to moderate injuries. Local residents rushed to help and informed the police, after which the injured were taken to Shahpur primary health centre.',
    contentHindi:
      'सोमवार सुबह आरा शहर से छात्रों को लेकर जा रही एक स्कूल बस की टक्कर पटना-बक्सर हाईवे पर शाहपुर अंडरपास के पास एक ऑटो रिक्शा से हो गई। बताया जाता है कि ऑटो ट्रक को ओवरटेक करने की कोशिश कर रहा था, तभी सामने से आ रही बस से भिड़ंत हो गई। हादसे में सात छात्र और ऑटो चालक घायल हो गए। स्थानीय लोगों ने तुरंत राहत कार्य शुरू किया और पुलिस को सूचना दी, जिसके बाद सभी घायलों को शाहपुर प्राथमिक स्वास्थ्य केंद्र भेजा गया।',
    category: 'accident',
    subcategory: 'road-safety',
    location: { district: 'Bhojpur', area: 'Shahpur' },
    tags: ['bihar', 'bhojpur', 'ara', 'shahpur', 'school-bus', 'accident', 'road-safety'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1541417904950-b855846fe074?w=800',
      publicId: 'school_bus_accident_ara',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: false,
    isFeatured: true,
    isTrending: false,
    views: 2100,
    uniqueViews: 1800,
    shares: 150,
    likes: 420,
    saves: 65,
    comments: 28,
    readTime: 3,
    trendScore: 72,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 18 * 60 * 60 * 1000),
  },
  {
    title: 'Tractor Overturns in Village Field, 3 Farmers Injured',
    titleHindi: 'खेत में ट्रैक्टर पलटा, 3 किसान घायल',
    slug: 'tractor-overturns-village-field-3-farmers-injured',
    summary:
      'Three farmers were injured when a tractor overturned while ploughing a field in Dumraon block of Buxar district.',
    summaryHindi:
      'बक्सर जिले के डुमरांव प्रखंड में खेत जुताई के दौरान ट्रैक्टर पलटने से तीन किसान घायल हो गए।',
    content:
      'The incident took place on Tuesday afternoon in a village under Dumraon block when a tractor overturned during ploughing work. Due to a sudden ditch in the field, the driver lost control and the vehicle flipped sideways. Three farmers who were sitting on the trolley behind the tractor fell and received serious injuries. They were immediately taken to Dumraon sub-divisional hospital where their condition is stated to be stable.',
    contentHindi:
      'मंगलवार दोपहर डुमरांव प्रखंड के एक गांव में खेत की जुताई के दौरान ट्रैक्टर पलट गया। बताया जाता है कि खेत में अचानक गड्ढा आने से चालक का संतुलन बिगड़ गया और ट्रैक्टर एक तरफ पलट गया। ट्रॉली पर बैठे तीन किसान नीचे गिर कर घायल हो गए। स्थानीय लोगों की मदद से उन्हें तुरंत डुमरांव अनुमंडलीय अस्पताल ले जाया गया, जहां डॉक्टरों ने उनकी स्थिति फिलहाल स्थिर बताई है।',
    category: 'accident',
    subcategory: 'local-incident',
    location: { district: 'Buxar', area: 'Dumraon' },
    tags: ['bihar', 'buxar', 'dumraon', 'tractor', 'farm-accident'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1513853156357-542cddf43c4f?w=800',
      publicId: 'tractor_overturn_field',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: false,
    isFeatured: false,
    isTrending: false,
    views: 650,
    uniqueViews: 580,
    shares: 35,
    likes: 95,
    saves: 12,
    comments: 6,
    readTime: 2,
    trendScore: 32,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
  {
    title: 'House Fire in Patna Slum, 15 Huts Damaged',
    titleHindi: 'पटना की झुग्गी बस्ती में आग, 15 झोपड़ियां जलकर खाक',
    slug: 'house-fire-patna-slum-15-huts-damaged',
    summary:
      'A sudden fire broke out in a slum area near Rajiv Nagar in Patna, damaging around 15 huts. No casualties were reported.',
    summaryHindi:
      'पटना के राजीव नगर के पास स्थित झुग्गी बस्ती में अचानक आग लगने से करीब 15 झोपड़ियां जलकर खाक हो गईं, हालांकि किसी के हताहत होने की सूचना नहीं है।',
    content:
      'On Wednesday afternoon, a fire broke out in a densely populated slum near Rajiv Nagar in Patna. Locals said the blaze started from a cooking gas stove and quickly spread to adjoining huts made of bamboo and plastic sheets. Fire brigade teams reached the spot and controlled the flames after an hour of effort. Many families lost their belongings and the administration has assured immediate relief materials.',
    contentHindi:
      'बुधवार दोपहर पटना के राजीव नगर के पास स्थित घनी झुग्गी बस्ती में आग लग गई। स्थानीय लोगों के मुताबिक आग की शुरुआत एक झोपड़ी में रखे गैस चूल्हे से हुई, जो देखते ही देखते बगल की बांस और प्लास्टिक से बनी झोपड़ियों तक फैल गई। सूचना मिलने पर दमकल की कई गाड़ियां मौके पर पहुंचीं और करीब एक घंटे की मशक्कत के बाद आग पर काबू पाया गया। घटना में कई परिवारों का सामान जलकर नष्ट हो गया है और प्रशासन ने तत्काल राहत सामग्री उपलब्ध कराने का आश्वासन दिया है।',
    category: 'accident',
    subcategory: 'fire-incident',
    location: { district: 'Patna', area: 'Rajiv Nagar' },
    tags: ['bihar', 'patna', 'fire', 'slum', 'rajiv-nagar'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1516408274753-8b26d470d4a5?w=800',
      publicId: 'slum_fire_patna',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: true,
    isFeatured: false,
    isTrending: true,
    views: 4500,
    uniqueViews: 3900,
    shares: 520,
    likes: 890,
    saves: 120,
    comments: 45,
    readTime: 3,
    trendScore: 88,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
  },
  {
    title: 'Boat Capsizes in Ganga Near Chausa, 2 Missing',
    titleHindi: 'चौसा के पास गंगा में नाव पलटी, 2 लापता',
    slug: 'boat-capsizes-ganga-near-chausa-2-missing',
    summary:
      'A small passenger boat overturned in the Ganga river near Chausa ghat in Buxar, leaving two people missing.',
    summaryHindi:
      'बक्सर के चौसा घाट के पास गंगा नदी में एक छोटी सवारी नाव पलट गई, जिसमें सवार दो लोग लापता हो गए।',
    content:
      'According to local sources, a wooden boat carrying around ten villagers from one ghat to another capsized due to strong currents in the Ganga river on Thursday morning. Fishermen present nearby managed to rescue most of the passengers, but two people are still missing. NDRF and SDRF teams have been called and a search operation is underway.',
    contentHindi:
      'स्थानीय सूत्रों के अनुसार गुरुवार सुबह लगभग दस ग्रामीणों को लेकर एक छोटी लकड़ी की नाव चौसा घाट के पास गंगा नदी में जा रही थी, तभी तेज धार के कारण नाव पलट गई। आसपास मौजूद मछुआरों ने तुरंत नदी में कूदकर अधिकांश लोगों को बाहर निकाल लिया, लेकिन दो व्यक्ति अब भी लापता हैं। एनडीआरएफ और एसडीआरएफ की टीमों को बुलाया गया है और खोज अभियान जारी है।',
    category: 'accident',
    subcategory: 'water-safety',
    location: { district: 'Buxar', area: 'Chausa' },
    tags: ['bihar', 'buxar', 'chausa', 'ganga', 'boat-accident'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800',
      publicId: 'boat_capsize_ganga',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: false,
    isFeatured: false,
    isTrending: false,
    views: 1800,
    uniqueViews: 1600,
    shares: 210,
    likes: 340,
    saves: 55,
    comments: 22,
    readTime: 3,
    trendScore: 65,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 36 * 60 * 60 * 1000),
  },
  {
    title: 'Electric Short Circuit Causes Shop Fire in Buxar Market',
    titleHindi: 'बक्सर बाजार में शॉर्ट सर्किट से दुकान में आग',
    slug: 'electric-short-circuit-causes-shop-fire-buxar-market',
    summary:
      'A fire broke out in a garment shop in the main Buxar market due to an electric short circuit. Goods worth lakhs were damaged.',
    summaryHindi:
      'बक्सर मुख्य बाजार में एक रेडिमेड कपड़ों की दुकान में शॉर्ट सर्किट से आग लग गई, जिसमें लाखों का सामान जलकर राख हो गया।',
    content:
      'Late Sunday night, an electrical short circuit triggered a fire in a ready-made garment shop located in the main Buxar market. As the shutters were down, smoke was noticed by neighbouring shopkeepers who immediately informed the fire brigade. Two fire tenders reached the spot and controlled the blaze after some time, but most of the stock was destroyed.',
    contentHindi:
      'रविवार देर रात बक्सर मुख्य बाजार स्थित एक रेडिमेड कपड़ों की दुकान में शॉर्ट सर्किट के कारण आग लग गई। दुकान का शटर बंद होने के कारण अंदर से धुआं उठता देख आसपास के दुकानदारों ने जानकारी दी और तुरंत दमकल विभाग को सूचना दी। दो दमकल गाड़ियां मौके पर पहुंचीं और काफी मशक्कत के बाद आग पर काबू पाया, लेकिन तब तक दुकान में रखा ज्यादातर स्टॉक जलकर नष्ट हो चुका था।',
    category: 'accident',
    subcategory: 'fire-incident',
    location: { district: 'Buxar', area: 'Main Market' },
    tags: ['bihar', 'buxar', 'market', 'fire', 'short-circuit'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1517940310602-26535839fe20?w=800',
      publicId: 'shop_fire_buxar',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: false,
    isFeatured: false,
    isTrending: false,
    views: 1100,
    uniqueViews: 980,
    shares: 72,
    likes: 185,
    saves: 28,
    comments: 10,
    readTime: 2,
    trendScore: 48,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
  },
  {
    title: 'Youth Drowns in Canal Near Koilwar, Body Recovered',
    titleHindi: 'कोईलवर के पास नहर में डूबा युवक, शव बरामद',
    slug: 'youth-drowns-canal-near-koilwar-body-recovered',
    summary:
      'A 22-year-old youth drowned while bathing in an irrigation canal near Koilwar barrage in Bhojpur district.',
    summaryHindi:
      'भोजपुर जिले के कोईलवर बैराज के पास नहर में नहाने के दौरान 22 वर्षीय युवक की डूबने से मौत हो गई।',
    content:
      'The incident took place on Friday afternoon when a group of friends went to bathe in the canal near Koilwar barrage. One of them slipped into deep water and could not be saved despite efforts by locals. Police and a disaster response team later recovered the body after a search of nearly two hours.',
    contentHindi:
      'शुक्रवार दोपहर कोईलवर बैराज के पास नहर में कुछ युवक नहाने गए थे। इसी दौरान एक युवक गहरे पानी में चला गया और बाहर नहीं निकल सका। स्थानीय लोगों ने उसे बचाने की कोशिश की, लेकिन सफलता नहीं मिली। सूचना मिलने पर पुलिस और आपदा प्रबंधन की टीम ने लगभग दो घंटे की तलाश के बाद शव को बरामद किया।',
    category: 'accident',
    subcategory: 'water-safety',
    location: { district: 'Bhojpur', area: 'Koilwar' },
    tags: ['bihar', 'bhojpur', 'koilwar', 'canal', 'drowning'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1528137871618-79d2761e3fd5?w=800',
      publicId: 'canal_drowning',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: false,
    isFeatured: false,
    isTrending: false,
    views: 2500,
    uniqueViews: 2200,
    shares: 180,
    likes: 510,
    saves: 45,
    comments: 32,
    readTime: 2,
    trendScore: 70,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 60 * 60 * 60 * 1000),
  },
  {
    title: 'Bike and Auto Collision in Danapur, 4 Injured',
    titleHindi: 'दानापुर में बाइक-ऑटो की टक्कर, 4 लोग घायल',
    slug: 'bike-auto-collision-danapur-4-injured',
    summary:
      'Four people, including two women, were injured when a bike and an auto collided near Saguna More in Danapur.',
    summaryHindi:
      'दानापुर के सगुना मोड़ के पास बाइक और ऑटो की टक्कर में दो महिला समेत चार लोग घायल हो गए।',
    content:
      'On Thursday evening, a speeding bike crashed into an auto rickshaw taking passengers towards Danapur railway station. The collision took place near Saguna More when the bike allegedly jumped the signal. All four injured persons were taken to a nearby private hospital by local residents. Traffic remained disrupted on the main road for about half an hour.',
    contentHindi:
      'गुरुवार शाम सगुना मोड़ के पास दानापुर रेलवे स्टेशन की ओर जा रहे एक ऑटो रिक्शा में तेज रफ्तार बाइक ने टक्कर मार दी। प्रत्यक्षदर्शियों के मुताबिक बाइक चालक ने सिग्नल तोड़ा, जिसके कारण यह हादसा हुआ। दुर्घटना में दो महिला सहित चार लोग घायल हो गए। स्थानीय लोगों ने सभी घायलों को नजदीकी निजी अस्पताल पहुंचाया। घटना के बाद मुख्य सड़क पर करीब आधे घंटे तक जाम की स्थिति बनी रही।',
    category: 'accident',
    subcategory: 'road-safety',
    location: { district: 'Patna', area: 'Danapur' },
    tags: ['bihar', 'patna', 'danapur', 'saguna-more', 'road-accident'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1520284899325-5eef064c2233?w=800',
      publicId: 'bike_auto_collision',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: false,
    isFeatured: false,
    isTrending: false,
    views: 780,
    uniqueViews: 700,
    shares: 38,
    likes: 130,
    saves: 18,
    comments: 8,
    readTime: 2,
    trendScore: 35,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
  {
    title: 'Child Injured After Falling From Roof in Rural Patna',
    titleHindi: 'ग्रामीण पटना में छत से गिरा बच्चा, घायल',
    slug: 'child-injured-after-falling-from-roof-rural-patna',
    summary:
      'An 8-year-old child sustained injuries after accidentally falling from the roof of his house in a village under Bihta block.',
    summaryHindi:
      'बिहटा प्रखंड के एक गांव में 8 वर्षीय बच्चा घर की छत से गिरकर घायल हो गया।',
    content:
      'The mishap occurred on Sunday afternoon when the child was playing on the roof with his friends. While running, he slipped and fell onto the concrete floor of the courtyard. Family members rushed him to AIIMS Patna where doctors are monitoring his condition. Police have advised parents to install safety railings on rooftops.',
    contentHindi:
      'रविवार दोपहर बिहटा प्रखंड के एक गांव में यह घटना उस समय हुई जब बच्चा अपने दोस्तों के साथ छत पर खेल रहा था। दौड़ते समय उसका पैर फिसल गया और वह नीचे आंगन के सीमेंटेड फर्श पर गिर पड़ा। परिजन तत्काल उसे इलाज के लिए एम्स पटना लेकर पहुंचे, जहां डॉक्टर उसकी स्थिति पर नजर रखे हुए हैं। पुलिस ने माता-पिता से अपील की है कि वे घर की छतों पर सुरक्षा रेलिंग अवश्य लगवाएं।',
    category: 'accident',
    subcategory: 'domestic-incident',
    location: { district: 'Patna', area: 'Bihta' },
    tags: ['bihar', 'patna', 'bihta', 'domestic-accident', 'child'],
    featuredImage: {
      url: 'https://images.unsplash.com/photo-1526498460520-4c246339dccb?w=800',
      publicId: 'child_roof_fall',
    },
    isPublished: true,
    isVerified: true,
    isBreaking: false,
    isFeatured: false,
    isTrending: false,
    views: 520,
    uniqueViews: 470,
    shares: 28,
    likes: 85,
    saves: 10,
    comments: 5,
    readTime: 2,
    trendScore: 28,
    coinsOnRead: 2,
    publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
]

const SEED_POLLS = [
  {
    question: 'Should Buxar-Ganga bridge have extra CCTV cameras for safety?',
    questionHindi:
      'क्या बक्सर गंगा घाट पर सुरक्षा के लिए अतिरिक्त सीसीटीवी कैमरे लगाने चाहिए?',
    options: [
      {
        text: 'Yes, immediately',
        textHindi: 'हां, बिल्कुल तुरंत होने चाहिए',
        votes: 782,
        voters: [],
      },
      {
        text: 'No, not required',
        textHindi: 'नहीं, इसकी जरूरत नहीं है',
        votes: 142,
        voters: [],
      },
      { text: "Can't say", textHindi: 'पता नहीं / कह नहीं सकते', votes: 68, voters: [] },
    ],
    totalVotes: 992,
    isActive: true,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  },
  {
    question: 'Do you support the new flyover construction on Buxar-Patna Highway?',
    questionHindi: 'क्या आप बक्सर-पटना हाईवे पर नए फ्लाईओवर निर्माण का समर्थन करते हैं?',
    options: [
      { text: 'Fully support', textHindi: 'पूरा समर्थन है', votes: 1245, voters: [] },
      { text: 'Not needed', textHindi: 'जरूरत नहीं है', votes: 312, voters: [] },
      { text: 'No opinion', textHindi: 'कोई राय नहीं', votes: 98, voters: [] },
    ],
    totalVotes: 1655,
    isActive: true,
    expiresAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
  },
  {
    question: 'Should schools in Buxar remain closed during extreme heat waves?',
    questionHindi: 'क्या भीषण गर्मी में बक्सर के स्कूल बंद रहने चाहिए?',
    options: [
      {
        text: 'Yes, children safety first',
        textHindi: 'हां, बच्चों की सुरक्षा पहले',
        votes: 2100,
        voters: [],
      },
      {
        text: 'No, studies should continue',
        textHindi: 'नहीं, पढ़ाई जारी रहनी चाहिए',
        votes: 540,
        voters: [],
      },
      {
        text: 'Only for primary classes',
        textHindi: 'केवल प्राथमिक कक्षाओं के लिए',
        votes: 380,
        voters: [],
      },
    ],
    totalVotes: 3020,
    isActive: true,
    expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
  },
  {
    question: 'Is the district administration doing enough for road safety in Buxar?',
    questionHindi:
      'क्या बक्सर में सड़क सुरक्षा के लिए जिला प्रशासन पर्याप्त काम कर रहा है?',
    options: [
      {
        text: 'Yes, good work',
        textHindi: 'हां, अच्छा काम हो रहा है',
        votes: 450,
        voters: [],
      },
      {
        text: 'Needs improvement',
        textHindi: 'सुधार की जरूरत है',
        votes: 1280,
        voters: [],
      },
      { text: 'Very poor', textHindi: 'बहुत खराब है', votes: 890, voters: [] },
    ],
    totalVotes: 2620,
    isActive: true,
    expiresAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
  },
  {
    question: 'Which issue concerns you the most in Buxar?',
    questionHindi: 'बक्सर में आपको सबसे अधिक चिंता किस मुद्दे की है?',
    options: [
      { text: 'Road condition', textHindi: 'सड़कों की हालत', votes: 1650, voters: [] },
      { text: 'Water supply', textHindi: 'पानी की आपूर्ति', votes: 980, voters: [] },
      { text: 'Electricity cuts', textHindi: 'बिजली कटौती', votes: 720, voters: [] },
      {
        text: 'Health facilities',
        textHindi: 'स्वास्थ्य सुविधाएं',
        votes: 560,
        voters: [],
      },
    ],
    totalVotes: 3910,
    isActive: true,
    expiresAt: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
  },
  {
    question: 'Should waste-to-energy plants be built in Buxar municipality?',
    questionHindi: 'क्या बक्सर नगर पालिका में वेस्ट-टू-एनर्जी प्लांट बनाए जाने चाहिए?',
    options: [
      {
        text: 'Yes, great initiative',
        textHindi: 'हां, बहुत अच्छी पहल',
        votes: 890,
        voters: [],
      },
      {
        text: 'No, too expensive',
        textHindi: 'नहीं, बहुत महंगा',
        votes: 340,
        voters: [],
      },
      {
        text: 'Need more study',
        textHindi: 'और अध्ययन की जरूरत',
        votes: 210,
        voters: [],
      },
    ],
    totalVotes: 1440,
    isActive: true,
    expiresAt: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000),
  },
]

export async function seedNewsAndPolls() {
  try {
    logger.info('Clearing existing News and Polls collections to reset mock data...')
    await News.deleteMany({})
    await Poll.deleteMany({})

    const adminUser = await User.findOne({ role: 'superadmin' }).select('name').lean()
    const reporterName = adminUser?.name || 'Reporter'
    const newsData = SEED_NEWS.map((article) => ({
      ...article,
      reporterName,
    }))

    const createdNews = await News.create(newsData)
    logger.info(
      `News mock data seeded successfully: created ${createdNews.length} articles.`,
    )

    const createdPolls = await Poll.create(SEED_POLLS)
    logger.info(
      `Polls mock data seeded successfully: created ${createdPolls.length} polls.`,
    )
  } catch (err) {
    logger.error('Failed to seed news & polls:', { err: String(err) })
  }
}
