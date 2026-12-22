/* ==========================================================================
   PSC exam sentence bank.

   Continuous Lok Sewa Aayog style administrative prose for Exam Mode. Every
   sentence ends with the danda (।), carries at least one Nepali numeral and
   at least one conjunct, and uses only characters shared by both keymaps in
   js/layouts.js (see tools/verify-corpus.js).
   ========================================================================== */
(function (root) {
  'use strict';

  var PSC_SENTENCES = [
    'नेपाल सरकारले आर्थिक वर्ष २०८१ को बजेटमा स्थानीय पूर्वाधार विकासका लागि ५० करोड रुपैयाँ विनियोजन गरेको छ।',
    'मन्त्रालयले ७७ जिल्लामा सचिवालय स्थापना गर्न परिपत्र जारी गरेको छ।',
    'कार्यालय प्रमुखले हस्ताक्षर गरेको प्रमाणपत्र ३ दिनभित्र सम्बन्धित निकायमा पठाउनुपर्नेछ।',
    'संविधानको धारा ५१ अनुसार राज्यले नागरिकको शिक्षा र स्वास्थ्यमा समान पहुँच सुनिश्चित गर्नुपर्छ।',
    'स्थानीय तहले २०८२ को वार्षिक योजना तर्जुमा गर्दा वडा समितिको सिफारिस अनिवार्य रूपमा लिनुपर्छ।',
    'प्रदेश सरकारले कृषि उत्पादन बढाउन २५ प्रतिशत अनुदान दिने निर्णय गरेको छ।',
    'न्यायपालिकाले २५ मुद्दाको सुनुवाइ गर्दा प्रमाण र साक्षीको भनाइलाई आधार मान्नुपर्ने हुन्छ।',
    'लोक सेवा आयोगले विज्ञापन गरेको पदमा १००० जनाले आवेदन दिएका छन्।',
    'सचिवालयले २५ कर्मचारीको दरबन्दी मिलान गरी कार्यविधि स्वीकृत गरेको छ।',
    '२०८१ को बजेट कार्यान्वयन गर्दा पारदर्शिता र जवाफदेही कायम गर्नुपर्ने नीति लिइएको छ।',
    'राजस्व चुहावट रोक्न भन्सार कार्यालयले ५ सीमा नाकामा विशेष अनुगमन सुरु गरेको छ।',
    'निर्वाचन आयोगले मतदाता नामावली अद्यावधिक गर्न २०८२ सालको माघ महिना तोकेको छ।',
    'गाउँपालिकाले खानेपानी आपूर्ति योजनाका लागि ५० लाख रुपैयाँ बजेट विनियोजन गरेको छ।',
    'विद्यालय व्यवस्थापन समितिले ३ महिनामा शिक्षकको उपस्थिति र पठनपाठनको अनुगमन गर्नुपर्छ।',
    'स्वास्थ्य कार्यालयले २५ स्वास्थ्य चौकीमा निःशुल्क खोप अभियान सञ्चालन गर्न निर्देशन दिएको छ।',
    'उद्योग तथा वाणिज्य कार्यालयमा नयाँ कम्पनी दर्ता गर्न ५ दिन लाग्नेछ।',
    'वन कार्यालयले अवैध काठ तस्करी नियन्त्रण गर्न २५ जनाको टोली परिचालन गरेको छ।',
    'पर्यटन बोर्डले हिमाली क्षेत्रमा १००० पर्यटक भित्र्याउने लक्ष्य राखेको छ।',
    'सडक विभागले ५० किलोमिटर राजमार्गको मर्मत सम्भारका लागि ठेक्का आह्वान गरेको छ।',
    'नागरिकता प्रमाणपत्र वितरण गर्दा जन्मदर्ता र बसाइँसराइका २ प्रमाण अनिवार्य गरिएको छ।',
    'अख्तियार दुरुपयोग अनुसन्धान आयोगले २५ उजुरीमा छानबिन सुरु गरेको छ।',
    'विद्युत् प्राधिकरणले ५०० मेगावाटको जलविद्युत् परियोजना निर्माण गर्न सम्झौता गरेको छ।',
    'राष्ट्रिय योजना आयोगले दिगो विकासका १७ लक्ष्यको प्रगति प्रतिवेदन सार्वजनिक गरेको छ।',
    'कृषि विकास बैंकले किसानलाई ५ प्रतिशत ब्याजमा ऋण उपलब्ध गराउने कार्यक्रम ल्याएको छ।',
    'सामाजिक सुरक्षा भत्ता वितरण गर्दा ५० हजार लाभग्राहीको पहिचान अनिवार्य रूपमा प्रमाणित गर्नुपर्छ।',
    'नगरपालिकाले फोहोरमैला व्यवस्थापनका लागि २५ वटा नयाँ गाडी खरिद गर्ने भएको छ।',
    'प्रमुख जिल्ला अधिकारीले ५० जनाको सुरक्षा टोली परिचालन गरी शान्ति सुरक्षा कायम राख्न निर्देशन दिएका छन्।',
    'श्रम कार्यालयले वैदेशिक रोजगारीमा जाने १००० कामदारको श्रम स्वीकृति अनलाइनबाट गर्ने व्यवस्था गरेको छ।',
    'सहकारी कार्यालयले २५ सहकारीको बचतकर्ता रकम सुरक्षित राख्न नियमावली संशोधन गरेको छ।',
    'विश्वविद्यालयले स्नातकोत्तर तहमा १०० सिटका लागि भर्ना आवेदन खुला गरेको छ।',
    'जिल्ला अदालतले ५ वर्ष कैद र ५० हजार जरिवानाको फैसला सुनाएको छ।',
    'सार्वजनिक खरिद कानुन अनुसार बोलपत्र आह्वान गर्दा २१ दिनको समय दिनुपर्छ।',
    'महालेखापरीक्षकको प्रतिवेदनले ५ मन्त्रालयको बजेट खर्चमा केही अनियमितता देखाएको छ।',
    'प्रदेश सभाले आगामी आर्थिक वर्ष २०८२ को नीति तथा कार्यक्रम पारित गरेको छ।',
    'स्थानीय विपद् व्यवस्थापन समितिले बाढी प्रभावित ५०० परिवारलाई राहत वितरण गरेको छ।',
    'खानेपानी तथा ढल व्यवस्थापन विभागले १००० घरधुरीलाई धारा जडान गर्ने योजना बनाएको छ।',
    'राष्ट्रिय परीक्षा बोर्डले २०८२ सालको प्रमाणपत्र वितरण मिति तोकेको छ।',
    'संघीय मामिला तथा सामान्य प्रशासन मन्त्रालयले ७७ जिल्लाका कर्मचारी समायोजनको निर्देशिका जारी गरेको छ।',
    'अर्थ मन्त्रालयले आयकर विवरण पेस गर्ने अन्तिम म्याद २०८२ भदौ १५ तोकेको छ।',
    'सूचना प्रविधि विभागले ५ सरकारी वेबसाइटको सुरक्षा परीक्षण गर्न तालिम दिएको छ।',
    'कर्मचारीले ५ दिनभित्र सबै निर्णय अभिलेखमा राख्नुपर्नेछ।',
    'आयोगले लिखित परीक्षाको नतिजा २५ दिनभित्र प्रकाशित गर्ने जनाएको छ।',
    'निर्माण व्यवसायीले ठेक्का सम्झौता अनुसार ५०० मिटर सडक कालोपत्रे गर्नुपर्नेछ।',
    'विद्यालयले १००० विद्यार्थीलाई निःशुल्क पाठ्यपुस्तक वितरण गरेको छ।',
    'स्वास्थ्य बीमा कार्यक्रममा ५० हजार रुपैयाँसम्मको उपचार खर्च समेटिएको छ।',
    'जलवायु परिवर्तनको असर न्यूनीकरण गर्न १००० बिरुवा रोप्ने कार्यक्रम सञ्चालन गरिएको छ।',
    'शहरी विकास मन्त्रालयले २५ नगरपालिकामा एकीकृत बस्ती विकास परियोजना सुरु गरेको छ।',
    'प्रहरी कार्यालयले ५० सवारीमाथि ट्राफिक नियम उल्लंघन गरेको कारण कारबाही गरेको छ।',
    'राहदानी विभागले अनलाइन आवेदनबाट ५ दिनमा राहदानी जारी गर्ने सेवा सुरु गरेको छ।',
    'बाल अधिकार समितिले बालश्रम निवारणका लागि ५ स्थानीय तहसँग समन्वय गरेको छ।',
    'कृषि अनुसन्धान परिषद्ले धानका ३ नयाँ जात विकास गरेको जनाएको छ।',
    'भूकम्पपछिको पुनर्निर्माणका लागि ५०० घरधुरीलाई अनुदान दिइएको छ।',
    'महिला तथा बालबालिका कार्यालयले ५० सचेतना कार्यक्रममार्फत लैंगिक हिंसा नियन्त्रण गर्ने जनाएको छ।',
    'सार्वजनिक सेवा प्रवाहलाई सरल बनाउन २५ एकीकृत सेवा केन्द्र स्थापना गरिएको छ।',
    'तथ्यांक विभागले २०८२ सालको जनगणनाको प्रारम्भिक नतिजा सार्वजनिक गरेको छ।',
    'सडक पूर्वाधार तथा यातायात मन्त्रालयले २५ पुल निर्माणको सम्झौता गरेको छ।',
    'खाद्य प्रविधि तथा गुणस्तर विभागले ५०० केजी म्याद गुज्रिएका खाद्य पदार्थ जफत गरेको छ।',
    'विदेशी लगानी स्वीकृत गर्दा ५० करोडभन्दा माथिको परियोजनामा विशेष जाँच गरिन्छ।',
    'कर्मचारीको वार्षिक मूल्यांकनमा ५ मापदण्डलाई आधार बनाइन्छ।',
    'स्थानीय तहले २०८२ सालभित्र सबै घरधुरीमा विद्युत् पहुँच पुर्याउने लक्ष्य राखेको छ।',
    'मन्त्रालयले २०८३ सालको कार्यतालिका अनुसार ७ प्रदेशमा अनुगमन समिति गठन गरेको छ।',
    'जिल्ला प्रशासन कार्यालयले ३ घण्टाभित्र राष्ट्रिय परिचयपत्र विवरण प्रमाणीकरण गर्ने व्यवस्था मिलाएको छ।',
    'नेपाल राष्ट्र बैंकले ५ लाखभन्दा माथिको नगद कारोबारमा विशेष निगरानी राख्ने निर्देशन जारी गरेको छ।',
    'महालेखा नियन्त्रक कार्यालयले ३५ दिनभित्र बेरुजु फस्र्योट गर्न सबै निकायलाई पत्राचार गरेको छ।',
    'राष्ट्रिय साइबर सुरक्षा केन्द्रले १० सरकारी सर्भरको सुरक्षा अद्यावधिक सम्पन्न गरेको छ।',
    'वडा कार्यालयले २ दिनभित्र जन्मदर्ता तथा बसाइँसराइ प्रमाणपत्र जारी गर्नुपर्ने नियम लागू गरेको छ।',
    'अर्थ मन्त्रालयले २०८२ मंसिर १५ भित्र दोस्रो त्रैमासिक खर्च विवरण पठाउन परिपत्र जारी गरेको छ।',
    'सिँचाइ विभागले १००० हेक्टर खेतीयोग्य जमिनमा बाह्रै महिना पानी पुर्याउने आयोजना अघि बढाएको छ।',
    'विश्वविद्यालय अनुदान आयोगले ५० शोधार्थीलाई अनुसन्धान वृत्ति प्रदान गर्ने निर्णय गरेको छ।',
    'उच्च अदालतले १५ दिनभित्र लिखित जवाफ पेस गर्न सम्बन्धित कार्यालयलाई आदेश दिएको छ।',
    'वाणिज्य तथा आपूर्ति विभागले २५ व्यापारिक फर्ममा मूल्य सूची तथा गुणस्तर अनुगमन गरेको छ।',
    'वन तथा वातावरण मन्त्रालयले २०८३ सालभित्र ५ लाख बिरुवा रोप्ने अभियान सञ्चालन गर्नेछ।',
    'नागरिक उड्डयन प्राधिकरणले १० दुर्गम विमानस्थलको धावनमार्ग मर्मत सम्भार सुरु गरेको छ।',
    'हुलाक सेवा विभागले ७७ वटै जिल्लामा आधुनिक पार्सल निगरानी प्रणाली विस्तार गरेको छ।',
    'युवा तथा खेलकुद मन्त्रालयले २०८२ मा प्रदेशस्तरीय १५ खेल प्रतियोगिता आयोजना गर्ने भएको छ।',
    'सहकारी विभागले ५० लाखभन्दा बढी बचत भएका संस्थाको नियमित लेखापरीक्षण अनिवार्य बनाएको छ।',
    'स्वास्थ्य सेवा विभागले १०० दुर्गम बस्तीमा घुम्ती स्वास्थ्य शिविर सञ्चालन गरेको छ।',
    'भूमि व्यवस्थापन तथा अभिलेख विभागले २० मालपोत कार्यालयमा अनलाइन जग्गा नामसारी सुरु गरेको छ।',
    'श्रम तथा रोजगार मन्त्रालयले २०८२ सालमा ५००० युवालाई निःशुल्क सीपमूलक तालिम दिने लक्ष्य लिएको छ।',
    'लोक सेवा आयोगले २०२ नम्बरको सूचनामार्फत लिखित परीक्षाको कार्यतालिका संशोधन गरेको छ।'
  ];

  /* Cohesive multi-sentence Lok Sewa Aayog administrative passages (notices,
     decisions, fiscal/budget reports, procurement and IT circulars). Every
     passage uses only characters shared by both Nepali layouts in
     js/layouts.js and carries Nepali numerals, dates and conjuncts so a full
     5-minute PSC practical exam runs continuously without repeating text. */
  var PSC_PASSAGES = [
    /* 1. Official Notice — Lok Sewa Aayog Recruitment Circular */
    'लोक सेवा आयोग केन्द्रीय कार्यालयले आर्थिक वर्ष २०८२ को वार्षिक कार्यतालिका अनुसार निजामती सेवाका विभिन्न प्राविधिक तथा अप्राविधिक पदमा पदपूर्ति गर्ने सूचना प्रकाशित गरेको छ। ' +
    'इच्छुक तथा योग्य नेपाली नागरिकले मिति २०८२ मंसिर १५ गतेभित्र अनलाइन प्रणालीमार्फत आवेदन फाराम पेस गर्नुपर्नेछ। ' +
    'लिखित परीक्षामा उत्तीर्ण भएका उम्मेदवारलाई कम्प्युटर सीप परीक्षण तथा अन्तर्वार्ताका लागि ७ दिनअघि नै सूचीकृत गरी जानकारी दिइनेछ। ' +
    'प्रयोगात्मक परीक्षामा नेपाली युनिकोड टंकण गति कम्तीमा २५ शब्द प्रतिमिनेट र शुद्धता ९० प्रतिशत अनिवार्य गरिएको छ। ' +
    'अपूर्ण वा म्याद नाघी प्राप्त भएका दरखास्त उपर कुनै कारबाही नगरिने व्यहोरा सम्बन्धित सबैमा सूचित गरिन्छ।',

    /* 2. Ministry Decision — Administrative Reform & Service Delivery */
    'संघीय मामिला तथा सामान्य प्रशासन मन्त्रालयको मिति २०८२ पुस १० गतेको सचिवस्तरीय निर्णय अनुसार देशभरका ७७ वटै जिल्ला प्रशासन कार्यालयमा एकीकृत डिजिटल सेवा प्रवाह लागू गरिएको छ। ' +
    'यस निर्णयबमोजिम नागरिकता प्रमाणपत्र तथा राष्ट्रिय परिचयपत्र वितरण प्रक्रियालाई सरल बनाई सेवाग्राहीको समय बचत गर्ने लक्ष्य लिइएको छ। ' +
    'प्रत्येक कार्यालयले दैनिक कार्यसम्पादन प्रतिवेदन विद्युतीय अभिलेख प्रणालीमा प्रविष्ट गरी ५ बजेभित्र मन्त्रालयमा पठाउनुपर्नेछ। ' +
    'सेवा प्रवाहमा ढिलासुस्ती वा लापरबाही गरेको पाइएमा सम्बन्धित कर्मचारीमाथि निजामती सेवा कानुन तथा नियमावली अनुसार विभागीय कारबाही गरिनेछ। ' +
    'पहिलो चरणमा २५ वटा उच्च चाप भएका कार्यालयमा टोकन प्रणाली तथा सहायता कक्ष स्थापना गरिसकिएको छ।',

    /* 3. Fiscal & Budget Report — Ministry of Finance */
    'अर्थ मन्त्रालयले आर्थिक वर्ष २०८२ को अर्धवार्षिक बजेट समीक्षा प्रतिवेदन सार्वजनिक गर्दै पुँजीगत खर्च बढाउन विशेष कार्ययोजना लागू गरेको जनाएको छ। ' +
    'प्रतिवेदन अनुसार चालु आर्थिक वर्षका लागि कुल १८ खर्ब ६० अर्ब रुपैयाँ विनियोजन गरिएकोमा पहिलो ६ महिनामा ४५ प्रतिशत राजस्व संकलन भएको छ। ' +
    'विकास निर्माणका आयोजनामा गुणस्तर कायम गर्न तथा समयमै भुक्तानी सुनिश्चित गर्न महालेखा नियन्त्रक कार्यालयले अनलाइन भुक्तानी प्रणालीलाई अनिवार्य बनाएको छ। ' +
    'स्थानीय तह तथा प्रदेश सरकारलाई हस्तान्तरण गरिने समानीकरण अनुदानको दोस्रो किस्ता मिति २०८२ माघ २५ भित्र निकासा गरिने निर्णय भएको छ। ' +
    'अनावश्यक चालु खर्चमा १५ प्रतिशत कटौती गरी शिक्षा र स्वास्थ्य पूर्वाधारमा लगानी केन्द्रित गर्ने नीति लिइएको छ।',

    /* 4. Public Procurement — Tender Notice */
    'सडक विभाग तथा भौतिक पूर्वाधार विकास कार्यालयले राष्ट्रिय राजमार्ग स्तरोन्नति परियोजना अन्तर्गत ५० किलोमिटर सडक कालोपत्रे गर्न विद्युतीय बोलपत्र आह्वान गरेको छ। ' +
    'सार्वजनिक खरिद कानुन तथा नियमावली अनुसार योग्य निर्माण व्यवसायीले सूचना प्रकाशित भएको मितिले ३० दिनभित्र बोलपत्र कागजात खरिद गरी दाखिला गर्नुपर्नेछ। ' +
    'बोलपत्र साथ रु ५० लाख बराबरको बैंक जमानत तथा अद्यावधिक कर चुक्ता प्रमाणपत्र अनिवार्य रूपमा संलग्न गर्नुपर्ने व्यवस्था छ। ' +
    'प्राप्त बोलपत्र मिति २०८२ फागुन २० गते दिउँसो २ बजे कार्यालय प्रमुख तथा प्रतिनिधिको रोहवरमा खोलिनेछ। ' +
    'कार्यसम्पादन सम्झौता भएको १८ महिनाभित्र निर्माण कार्य सम्पन्न नगरेमा प्रचलित कानुनबमोजिम जरिवाना असुलउपर गरिनेछ।',

    /* 5. Digital Governance & IT Security Directive */
    'सूचना प्रविधि विभागले सबै सरकारी निकायका वेबसाइट तथा डेटा केन्द्रको साइबर सुरक्षा सुदृढ बनाउन नयाँ कार्यविधि २०८२ जारी गरेको छ। ' +
    'कार्यविधि अनुसार प्रत्येक मन्त्रालय तथा विभागले प्रत्येक ३ महिनामा प्रणालीको सुरक्षा परीक्षण गरी प्रतिवेदन राष्ट्रिय साइबर सुरक्षा केन्द्रमा बुझाउनुपर्नेछ। ' +
    'सरकारी अभिलेखको गोपनीयता तथा सुरक्षाका लागि बहुस्तरीय प्रमाणीकरण र नियमित ब्याकअप व्यवस्था अनिवार्य गरिएको छ। ' +
    'आगामी असार मसान्त २०८३ भित्र ७५३ वटै स्थानीय तहको सूचना प्रणालीलाई एकीकृत नागरिक एपसँग आबद्ध गर्ने लक्ष्य निर्धारण गरिएको छ। ' +
    'प्रणाली सञ्चालनमा दक्ष जनशक्ति तयार पार्न ५०० जना कम्प्युटर अपरेटरलाई विशेष प्राविधिक तालिम प्रदान गरिनेछ।',

    /* 6. Local Government Planning & Social Security */
    'स्थानीय तहको वार्षिक नीति तथा कार्यक्रम तर्जुमा गर्दा वडा तहबाटै नागरिकको प्रत्यक्ष सहभागिता सुनिश्चित गर्न परिपत्र जारी गरिएको छ। ' +
    'गाउँपालिका तथा नगरपालिकाले आगामी आर्थिक वर्ष २०८३ को बजेट निर्माण गर्दा खानेपानी तथा कृषि उत्पादनलाई उच्च प्राथमिकता दिनुपर्नेछ। ' +
    'सामाजिक सुरक्षा भत्ता वितरणलाई पारदर्शी बनाउन बैंक खातामार्फत त्रैमासिक रूपमा रकम भुक्तानी गर्ने प्रणाली पूर्ण रूपमा कार्यान्वयन गरिएको छ। ' +
    'वडा कार्यालयले प्रत्येक आर्थिक वर्षको भदौ १५ भित्र लाभग्राहीको विवरण अद्यावधिक गरी पञ्जीकरण विभागमा पठाउनुपर्नेछ। ' +
    'विपद् व्यवस्थापन कोषमा कुल बजेटको कम्तीमा ५ प्रतिशत रकम सुरक्षित राखी बाढी तथा पहिरो प्रभावित परिवारलाई तत्काल राहत वितरण गरिनेछ।',

    /* 7. Education & Scholarship Policy Circular */
    'शिक्षा तथा मानव स्रोत विकास केन्द्रले सामुदायिक विद्यालयको शैक्षिक गुणस्तर अभिवृद्धि गर्न १० बुँदे सुधार कार्यक्रम घोषणा गरेको छ। ' +
    'नयाँ शैक्षिक सत्र २०८२ बाट देशभरका सबै आधारभूत तथा माध्यमिक विद्यालयमा निःशुल्क पाठ्यपुस्तक समयमै पुर्याउन मुद्रण तथा वितरण तालिका स्वीकृत गरिएको छ। ' +
    'जेहेन्दार तथा विपन्न वर्गका २५०० विद्यार्थीलाई प्राविधिक शिक्षा अध्ययनका लागि वार्षिक छात्रवृत्ति उपलब्ध गराउने निर्णय भएको छ। ' +
    'विद्यालय व्यवस्थापन समिति तथा प्रधानाध्यापकले प्रत्येक त्रैमासिकमा सिकाइ उपलब्धि मूल्यांकन गरी स्थानीय शिक्षा शाखामा प्रतिवेदन पेस गर्नुपर्नेछ। ' +
    'शिक्षण सिकाइलाई प्रविधिमैत्री बनाउन ३०० विद्यालयमा आधुनिक कम्प्युटर प्रयोगशाला स्थापना गरिनेछ।',

    /* 8. Health Insurance & Public Hospital Standards */
    'स्वास्थ्य तथा जनसंख्या मन्त्रालयले नागरिकको आधारभूत स्वास्थ्य सेवामा सहज पहुँच विस्तार गर्न सबै प्रादेशिक अस्पतालमा आकस्मिक सेवा स्तरोन्नति गर्ने निर्णय गरेको छ। ' +
    'स्वास्थ्य बीमा बोर्डले प्रतिपरिवार रु १ लाखसम्मको उपचार सुविधा व्यवस्थित बनाउन अनलाइन दाबी भुक्तानी प्रणालीलाई अझ छिटो र पारदर्शी बनाएको छ। ' +
    'दुर्गम जिल्लाका ५० स्वास्थ्य चौकीमा आवश्यक ९८ प्रकारका औषधि वर्षभरि नै निःशुल्क उपलब्ध गराउन आपूर्ति व्यवस्थापन सुदृढ पारिएको छ। ' +
    'मातृ तथा शिशु स्वास्थ्य सुरक्षाका लागि नियमित खोप अभियान र पोषण कार्यक्रमलाई वडास्तरसम्म प्रभावकारी रूपमा सञ्चालन गरिएको छ। ' +
    'अस्पतालको सरसफाइ तथा बिरामीमैत्री व्यवहारको अनुगमन गर्न ५ सदस्यीय निरीक्षण समिति गठन गरिएको छ।',

    /* 9. Energy, Agriculture & Sustainable Development */
    'विद्युत् तथा जलस्रोत मन्त्रालयले आगामी ५ वर्षभित्र ५००० मेगावाट जलविद्युत् उत्पादन गरी आन्तरिक खपत र क्षेत्रीय निर्यात विस्तार गर्ने मार्गचित्र तयार पारेको छ। ' +
    'राष्ट्रिय योजना आयोगको १६ औँ आवधिक योजनाले दिगो विकासका लक्ष्य हासिल गर्न कृषि आधुनिकीकरण र हरित अर्थतन्त्रमा विशेष जोड दिएको छ। ' +
    'कृषि विकास बैंक तथा सहकारी संस्थामार्फत साना किसानलाई ५ प्रतिशत सहुलियत ब्याजदरमा सिँचाइ तथा बीउबिजन ऋण प्रवाह गरिनेछ। ' +
    'जलवायु परिवर्तनको जोखिम न्यूनीकरण गर्न हिमाली तथा पहाडी क्षेत्रका २०० सामुदायिक वनमा वृक्षारोपण तथा जलाधार संरक्षण कार्यक्रम थालिएको छ। ' +
    'उत्पादनमूलक उद्योग प्रवर्द्धन गर्न निर्यातमा आधारित नगद अनुदान प्रणालीलाई समयसापेक्ष परिमार्जन गरिएको छ।',

    /* 10. Good Governance, Audit & Transparency */
    'महालेखापरीक्षकको ६२ औँ वार्षिक प्रतिवेदनले सार्वजनिक निकायमा बेरुजु न्यूनीकरण गर्न आन्तरिक नियन्त्रण प्रणाली बलियो बनाउनुपर्ने सुझाव दिएको छ। ' +
    'सबै मन्त्रालय तथा संवैधानिक आयोगले लेखापरीक्षणबाट औँल्याइएका कैफियत ३५ दिनभित्र फर्स्योट गरी प्रगति विवरण सार्वजनिक गर्नुपर्नेछ। ' +
    'सूचनाको हक सम्बन्धी कानुन अनुसार प्रत्येक सरकारी कार्यालयले प्रत्येक ३ महिनामा स्वतः प्रकाशन गर्नुपर्ने विवरण वेबसाइटमा अद्यावधिक राख्नुपर्छ। ' +
    'भ्रष्टाचार नियन्त्रण तथा सुशासन प्रवर्द्धनका लागि अख्तियार दुरुपयोग अनुसन्धान आयोग र राष्ट्रिय सतर्कता केन्द्रबीच नियमित समन्वय भइरहेको छ। ' +
    'नागरिक बडापत्रको पूर्ण पालना गरी समयमै सेवा प्रदान गर्नु प्रत्येक राष्ट्रसेवक कर्मचारीको प्रमुख कर्तव्य हो।',

    /* 11. Federalism & Local Level Coordination */
    'संघ प्रदेश र स्थानीय तहबीचको सहकार्य सहअस्तित्व र समन्वयलाई अझ प्रभावकारी बनाउन अन्तरसरकारी वित्त परिषद्को बैठक सम्पन्न भएको छ। ' +
    'देशभरका ७५३ स्थानीय तहले आफ्नो वार्षिक नीति तथा कार्यक्रम असार १० भित्र सभामा पेस गरी असार मसान्तभित्र पारित गर्नुपर्ने कानुनी व्यवस्था छ। ' +
    'राजस्व बाँडफाँड तथा समानीकरण अनुदानको विवरण प्रत्येक चौमासिकमा सार्वजनिक गर्दा स्थानीय सुशासनमा नागरिकको विश्वास बढेको छ। ' +
    'विकास आयोजनाको दोहोरोपना हटाउन तीनै तहका योजना बैंकबीच डिजिटल आबद्धता विस्तार गरिँदैछ।',

    /* 12. Disaster Risk Reduction & Emergency Response */
    'राष्ट्रिय विपद् जोखिम न्यूनीकरण तथा व्यवस्थापन प्राधिकरणले मनसुनजन्य बाढी पहिरो र डुबानबाट हुनसक्ने क्षति कम गर्न पूर्वतयारी कार्ययोजना लागू गरेको छ। ' +
    'सबै ७७ जिल्लाका आपत्कालीन कार्यसञ्चालन केन्द्रलाई २४ घण्टा सक्रिय राखी मौसम पूर्वानुमान सूचना स्थानीय तहसम्म पुर्याइनेछ। ' +
    'जोखिमयुक्त बस्तीका परिवारलाई सुरक्षित स्थानमा स्थानान्तरण गर्न र राहत सामग्री भण्डारण गर्न प्रदेश सरकारले रु ५० करोड विनियोजन गरेको छ। ' +
    'समुदायस्तरमा स्वयंसेवक परिचालन तथा प्राथमिक उपचार तालिम सञ्चालन गरी तत्काल उद्धार क्षमता सुदृढ पारिएको छ।',

    /* 13. Digital Land Administration & Survey */
    'भूमि व्यवस्थापन तथा अभिलेख विभागले देशभरका १२० मालपोत तथा नापी कार्यालयमा अनलाइन सेवा विस्तार गरी कागजरहित प्रशासनतर्फ महत्वपूर्ण कदम चालेको छ। ' +
    'जग्गाधनी प्रमाणपुर्जा कित्ताकाट र रोक्का फुकुवाको विवरण डिजिटल प्रणालीमा प्रविष्ट हुँदा सेवाग्राहीको समय र खर्च दुवै बचत भएको छ। ' +
    'भूउपयोग नीति अनुसार कृषि आवासीय व्यावसायिक र वन क्षेत्रको वर्गीकरण गरी स्थानीय तहले नक्सा अद्यावधिक गर्नुपर्नेछ। ' +
    'डिजिटल अभिलेखको सुरक्षाका लागि नियमित ब्याकअप र बहुस्तरीय प्रमाणीकरण प्रणाली अनिवार्य गरिएको छ।',

    /* 14. Tourism Promotion & Heritage Conservation */
    'संस्कृति पर्यटन तथा नागरिक उड्डयन मन्त्रालयले आगामी दशकलाई पर्यटन प्रवर्द्धन वर्षका रूपमा मनाउन एकीकृत कार्ययोजना तयार पारेको छ। ' +
    'विश्व सम्पदा सूचीमा रहेका प्राचीन मन्दिर दरबार क्षेत्र र प्राकृतिक निकुञ्जको संरक्षणमा स्थानीय समुदायको सहभागिता सुनिश्चित गरिनेछ। ' +
    'नयाँ पदमार्ग विकास होमस्टे स्तरोन्नति र विमानस्थल सुरक्षा सुधारमार्फत वार्षिक १५ लाख पर्यटक भित्र्याउने लक्ष्य लिइएको छ। ' +
    'पर्यटकको सुविधाका लागि मुख्य गन्तव्यमा बहुभाषिक सूचना केन्द्र र डिजिटल भुक्तानी सेवा विस्तार भइरहेको छ।',

    /* 15. Banking, Financial Inclusion & Digital Payments */
    'नेपाल राष्ट्र बैंकले वित्तीय साक्षरता अभिवृद्धि र डिजिटल भुक्तानी प्रवर्द्धन गर्न सबै ७ प्रदेशका वाणिज्य तथा विकास बैंकलाई विशेष निर्देशन जारी गरेको छ। ' +
    'ग्रामीण तथा दुर्गम गाउँपालिकामा शाखारहित वित्तीय र मोबाइल भुक्तानी सेवा विस्तार भएपछि नागरिकको बचत गर्ने बानीमा सकारात्मक सुधार आएको छ। ' +
    'साना तथा मझौला उद्यमलाई प्रोत्साहन गर्न ५ प्रतिशत सहुलियतपूर्ण कर्जा प्रवाह र सरल कागजी प्रक्रिया लागू गरिएको छ। ' +
    'विद्युतीय कारोबारलाई सुरक्षित राख्न ग्राहक पहिचान अद्यावधिक र साइबर सचेतना अभियान नियमित रूपमा सञ्चालन भइरहेका छन्।',

    /* 16. Transport Infrastructure & Road Safety */
    'भौतिक पूर्वाधार तथा यातायात मन्त्रालयले पूर्व पश्चिम राजमार्गका ४०० किलोमिटर खण्ड स्तरोन्नति तथा रणनीतिक सडक सञ्जाल विस्तारलाई उच्च प्राथमिकतामा राखेको छ। ' +
    'सडक दुर्घटना न्यूनीकरण गर्न मुख्य राजमार्गमा गति नियन्त्रण चिह्न ट्राफिक बत्ती र नियमित सवारी जाँचपास प्रणाली कडाइका साथ लागू गरिनेछ। ' +
    'यातायात व्यवस्था कार्यालयबाट सवारी चालक अनुमतिपत्र नवीकरण तथा कर भुक्तानी अनलाइन माध्यमबाट गर्न सकिने व्यवस्था विस्तार गरिएको छ। ' +
    'गुणस्तरीय निर्माण सामग्रीको प्रयोग सुनिश्चित गर्न प्रयोगशाला परीक्षण प्रतिवेदन बिना भुक्तानी नदिने नीति कार्यान्वयनमा आएको छ।',

    /* 17. Foreign Employment & Skill Certification */
    'श्रम रोजगार तथा सामाजिक सुरक्षा मन्त्रालयले वैदेशिक रोजगारीलाई सुरक्षित मर्यादित र सीपमूलक बनाउन अभिमुखीकरण तालिमलाई अनिवार्य गरेको छ। ' +
    'श्रम स्वीकृति बीमा र कल्याणकारी कोषको रकम अनलाइन प्रणालीबाटै २४ घण्टाभित्र जम्मा गर्न सकिने भएपछि श्रमिकले कार्यालय धाउनुपर्ने झन्झट हटेको छ। ' +
    'स्वदेशमै रोजगारी सिर्जना गर्न प्रधानमन्त्री रोजगार कार्यक्रम तथा प्राविधिक सीप परीक्षणमार्फत ५० हजार युवाको दक्षता प्रमाणीकरण गरिँदैछ। ' +
    'सामाजिक सुरक्षा कोषमा औपचारिक तथा अनौपचारिक क्षेत्रका श्रमिकको आबद्धता क्रमशः विस्तार भइरहेको छ।',

    /* 18. Judicial Reform & Case Management */
    'न्यायपालिकाको ५ बर्से रणनीतिक योजनाले छिटो छरितो र गुणस्तरीय न्याय सम्पादनका लागि मुद्दा व्यवस्थापन प्रणालीलाई आधुनिक बनाएको छ। ' +
    'अदालतमा पेसी सूची तारेख र फैसलाको पूर्णपाठ वेबसाइटमार्फत सार्वजनिक हुँदा सेवाग्राहीलाई सूचना प्राप्त गर्न सहज भएको छ। ' +
    'मेलमिलाप केन्द्रको सक्रियताबाट साना देवानी विवाद स्थानीय स्तरमै आपसी सहमतिमा समाधान हुने क्रम बढेको छ। ' +
    'असहाय तथा विपन्न नागरिकलाई निःशुल्क कानुनी सहायता उपलब्ध गराउन सबै ७७ जिल्लामा वैतनिक कानुन व्यवसायीको व्यवस्था गरिएको छ।',

    /* 19. Forest Conservation & Climate Adaptation */
    'वन तथा वातावरण मन्त्रालयले दिगो वन व्यवस्थापनमार्फत काठ तथा गैरकाष्ठ वन पैदावारको उत्पादन वृद्धि गर्ने लक्ष्य राखेको छ। ' +
    'सामुदायिक वन उपभोक्ता समूहको सक्रियताले देशको कुल क्षेत्रफलको ४५ प्रतिशतभन्दा बढी भूभाग वनले ढाकेको उल्लेखनीय उपलब्धि हासिल भएको छ। ' +
    'डढेलो नियन्त्रण वन्यजन्तु संरक्षण र चुरे क्षेत्रको जलाधार व्यवस्थापनका लागि तीनै तहका सरकारबीच सहकार्य बढाइएको छ। ' +
    'स्वच्छ वायु र हरित सहर निर्माणका लागि उद्योगमा प्रदूषण मापदण्ड परीक्षण नियमित गरिएको छ।',

    /* 20. Statistical System & Census Data */
    'राष्ट्रिय तथ्यांक कार्यालयले नीति निर्माणलाई प्रमाणमा आधारित बनाउन जनसांख्यिक आर्थिक र सामाजिक सूचकको नियमित सर्वेक्षण सञ्चालन गर्दै आएको छ। ' +
    'पछिल्लो २०७८ को राष्ट्रिय जनगणनाको नतिजाले शिक्षा स्वास्थ्य आवास र डिजिटल पहुँचका क्षेत्रमा भएका प्रगति तथा चुनौती स्पष्ट रूपमा देखाएको छ। ' +
    'प्रदेश तथा स्थानीय तहका योजना निर्माणमा आधिकारिक तथ्यांकको प्रयोग अनिवार्य गर्दा स्रोतको न्यायपूर्ण वितरण सम्भव भएको छ। ' +
    'खुला तथ्यांक पोर्टलमार्फत शोधकर्ता विद्यार्थी र सर्वसाधारणलाई तालिका तथा प्रतिवेदन सहजै उपलब्ध गराइएको छ।',

    /* 21. Central Bank & Digital Banking Governance */
    'नेपाल राष्ट्र बैंकले वित्तीय स्थायित्व कायम गर्न तथा डिजिटल भुक्तानी प्रणालीलाई सुरक्षित बनाउन नयाँ निर्देशिका २०८२ लागू गरेको छ। ' +
    'बैंक तथा वित्तीय संस्थाले ५ लाखभन्दा माथिको शंकास्पद कारोबारको विवरण नियमित रूपमा वित्तीय जानकारी एकाइमा पठाउनुपर्ने व्यवस्था छ। ' +
    'ग्रामीण तथा दुर्गम क्षेत्रका नागरिकमा वित्तीय पहुँच विस्तार गर्न शाखारहित बैंक र मोबाइल वालेट सेवालाई प्राथमिकता दिइएको छ। ' +
    'साइबर जोखिम न्यूनीकरणका लागि प्रत्येक त्रैमासमा प्रणाली सुरक्षा परीक्षण तथा ग्राहक सचेतना कार्यक्रम सञ्चालन गर्न अनिवार्य गरिएको छ।',

    /* 22. Consumer Protection & Market Monitoring */
    'वाणिज्य आपूर्ति तथा उपभोक्ता संरक्षण विभागले चाडपर्व लक्षित विशेष बजार अनुगमन टोली ७७ वटै जिल्लामा परिचालन गरेको छ। ' +
    'म्याद गुज्रिएका वस्तु बिक्री वितरण गर्ने तथा कृत्रिम अभाव सिर्जना गरी मूल्य वृद्धि गर्ने २५ व्यापारिक फर्ममाथि जरिवाना गरिएको छ। ' +
    'प्रत्येक पसलले उपभोक्ताले सहजै देख्ने ठाउँमा अद्यावधिक मूल्य सूची तथा व्यवसाय दर्ता प्रमाणपत्र राख्नुपर्ने कानुनी व्यवस्था छ। ' +
    'गुनासो सुनुवाइलाई छिटो बनाउन टोल फ्री नम्बर तथा अनलाइन उजुरी पोर्टल २४ घण्टा सञ्चालनमा ल्याइएको छ।',

    /* 23. Civil Aviation & Regional Connectivity */
    'नेपाल नागरिक उड्डयन प्राधिकरणले हवाई सुरक्षालाई सुदृढ बनाउन दुर्गम पहाडी तथा हिमाली क्षेत्रका १५ विमानस्थलको स्तरोन्नति कार्य अघि बढाएको छ। ' +
    'मौसम पूर्वानुमान उपकरण र आधुनिक सञ्चार प्रणाली जडान गरिएपछि उडान रद्द हुने दर २० प्रतिशतले घटेको प्रतिवेदनले देखाएको छ। ' +
    'अन्तर्राष्ट्रिय तथा आन्तरिक विमानस्थलमा यात्रु सेवाको गुणस्तर मापन गर्न प्रत्येक ६ महिनामा प्राविधिक अडिट गरिने निर्णय भएको छ। ' +
    'पर्यटन तथा व्यापार विस्तारमा क्षेत्रीय हवाई सञ्जालको योगदान महत्वपूर्ण मानिएको छ।',

    /* 24. Postal Modernization & Telecom Expansion */
    'सूचना तथा सञ्चार प्रविधि मन्त्रालयले दुर्गम गाउँपालिकामा उच्च गतिको इन्टरनेट सेवा विस्तार गर्न ३ वर्षे विशेष योजना स्वीकृत गरेको छ। ' +
    'हुलाक सेवा विभागले परम्परागत चिठी वितरणका अतिरिक्त अनलाइन व्यापार पार्सल तथा सरकारी कागजात निगरानी सेवा ५० जिल्लामा सुरु गरेको छ। ' +
    'आगामी २०८३ सालभित्र ७५३ स्थानीय तहका सबै वडा कार्यालय र सामुदायिक विद्यालयमा ब्रोडब्यान्ड जडान गर्ने लक्ष्य निर्धारण गरिएको छ। ' +
    'यस पहलबाट अनलाइन शिक्षा टेलिमेडिसिन तथा डिजिटल नागरिक सेवाको पहुँच व्यापक रूपमा बढ्ने अपेक्षा गरिएको छ।',

    /* 25. Youth Skills & Employment Promotion */
    'श्रम रोजगार तथा सामाजिक सुरक्षा मन्त्रालयले आन्तरिक रोजगारी सिर्जना गर्न २०८२ सालमा ५००० युवालाई निःशुल्क प्राविधिक तालिम प्रदान गर्ने घोषणा गरेको छ। ' +
    'विद्युतीय जडान नल जडान सूचना प्रविधि तथा आधुनिक कृषि विषयमा ३ महिने सीप प्रमाणीकरण कार्यक्रम सञ्चालन गरिनेछ। ' +
    'तालिम सम्पन्न गरेका योग्य युवालाई स्थानीय उद्योग र उद्यम विकास कार्यक्रमसँग जोडी सहुलियत कर्जा उपलब्ध गराउने व्यवस्था मिलाइएको छ। ' +
    'रोजगार सूचना केन्द्रमार्फत प्रत्येक महिना उपलब्ध अवसरको सूची सार्वजनिक गरिन्छ।',

    /* 26. Water Supply & Irrigation Projects */
    'खानेपानी तथा सिँचाइ मन्त्रालयले पहाडी सुक्खा क्षेत्रका १०० बस्तीमा सौर्य शक्तिबाट चल्ने लिफ्ट खानेपानी योजना निर्माण सुरु गरेको छ। ' +
    'तराईका १००० हेक्टर कृषि भूमिमा बाह्रै महिना सिँचाइ सुविधा पुर्याउन नहर मर्मत तथा भूमिगत सिँचाइ कार्यक्रम विस्तार गरिएको छ। ' +
    'प्रत्येक उपभोक्ता समितिले वार्षिक आयव्यय विवरण सार्वजनिक सुनुवाइमार्फत अनुमोदन गराउनुपर्ने अनिवार्य प्रावधान राखिएको छ। ' +
    'सुरक्षित खानेपानी परीक्षणका लागि प्रदेशस्तरमा ७ आधुनिक प्रयोगशाला स्थापना गरिएका छन्।',

    /* 27. Federalism & Intergovernmental Coordination */
    'संघीय व्यवस्थाको प्रभावकारी कार्यान्वयनका लागि संघ प्रदेश र स्थानीय तहबीच साझा अधिकार क्षेत्रको स्पष्ट व्याख्या गर्न कार्यदल गठन गरिएको छ। ' +
    'राष्ट्रिय समन्वय परिषद्को बैठकले दोहोरो योजना हटाउने तथा एकीकृत परियोजना बैंक प्रणाली लागू गर्ने महत्त्वपूर्ण सहमति गरेको छ। ' +
    'प्राविधिक जनशक्तिको अभाव पूर्ति गर्न २०८२ सालभित्र २५० प्राविधिक कर्मचारीको सरुवा तथा पदस्थापन प्रक्रिया टुंग्याइनेछ। ' +
    'संविधानको मर्म अनुसार सेवा प्रवाहलाई नागरिकमैत्री र उत्तरदायी बनाउन नियमित मूल्यांकन गरिन्छ।',

    /* 28. Right to Information & Records Transparency */
    'राष्ट्रिय सूचना आयोगले सार्वजनिक निकायका सूचना अधिकारीलाई अभिलेख व्यवस्थापन तथा सक्रिय सूचना प्रकाशनसम्बन्धी ३ दिने तालिम प्रदान गरेको छ। ' +
    'प्रत्येक सरकारी कार्यालयले प्रत्येक ३ महिनामा बजेट खर्च निर्णय विवरण तथा कर्मचारी नामावली वेबसाइटमा अद्यावधिक गर्नुपर्नेछ। ' +
    'सूचना मागको निवेदन दर्ता भएको १५ दिनभित्र कानुनबमोजिम जानकारी उपलब्ध नगराएमा सम्बन्धित अधिकारीमाथि कारबाही हुनसक्छ। ' +
    'पारदर्शिता र खुला शासन अभ्यासले सार्वजनिक संस्थाप्रति नागरिकको विश्वास अझ बलियो बनाएको छ।'
  ];

  /* Curated English official/administrative passages for PSC Exam Mode when
     Layout is switched to English QWERTY. Strict 1:1 ASCII QWERTY characters
     covering letters, digits, dates, percentages and standard punctuation. */
  var ENGLISH_PSC_PASSAGES = [
    /* 1. Public Service Commission Examination Notice */
    'The Public Service Commission has published its annual examination calendar for fiscal year 2082/83 covering gazetted and non-gazetted computer operator positions. ' +
    'Eligible candidates must submit their online application forms before the closing date of 2082-09-15 through the official recruitment portal. ' +
    'Applicants who qualify in the written test will be invited for the practical computer skill assessment within 14 working days of result publication. ' +
    'To pass the practical typing examination, candidates must achieve at least 25 net words per minute with 90 percent accuracy under timed conditions.',

    /* 2. E-Governance and Cybersecurity Circular */
    'The Department of Information Technology has issued updated cybersecurity guidelines for all federal ministries, provincial offices, and municipal portals. ' +
    'Every government agency is required to conduct a quarterly vulnerability audit and submit a compliance summary to the national security center. ' +
    'Multi-factor authentication, encrypted daily backups, and strict role-based access controls are now mandatory across all public record databases. ' +
    'By the end of fiscal year 2083, more than 750 local government units are scheduled to integrate their citizen services into a unified digital platform.',

    /* 3. Fiscal Budget and Public Expenditure Directive */
    'The Ministry of Finance released its mid-year budget review highlighting steady revenue collection and prioritized capital expenditure across infrastructure projects. ' +
    'During the first 6 months of the fiscal year, total revenue reached 45 percent of the annual target while recurrent expenses were trimmed by 15 percent. ' +
    'All spending units must process contractor invoices through the centralized treasury payment system to ensure transparency and timely settlement. ' +
    'Equalization grants allocated to provincial and local governments will be disbursed in 4 scheduled installments based on verified quarterly progress reports.',

    /* 4. Public Procurement and Bidding Standards */
    'Under the Public Procurement Act and accompanying regulations, all infrastructure contracts exceeding 20 million rupees must be invited through electronic bidding. ' +
    'Interested firms are granted a minimum window of 30 calendar days to download specifications, attend pre-bid briefings, and upload sealed proposals. ' +
    'Each submission must include a valid tax clearance certificate, updated company registration, and a bank guarantee equal to 2.5 percent of the estimated cost. ' +
    'Bids are opened publicly at 14:00 hours on the closing date in the presence of evaluation committee members and authorized bidder representatives.',

    /* 5. Office Records, Archiving and Right to Information */
    'Proper records management is essential for institutional memory, legal accountability, and prompt public service delivery across government offices. ' +
    'All official correspondence, cabinet decisions, and financial ledgers must be indexed by fiscal year, department code, and subject classification. ' +
    'In accordance with the Right to Information Act, every public office shall proactively publish its quarterly expenditure, staff roster, and service standards. ' +
    'Designated information officers are responsible for responding to citizen inquiries within 15 days and maintaining a complete digital archive of released documents.',

    /* 6. Municipal Service Delivery and Citizen Charter */
    'Local municipalities have upgraded their ward offices with digital token counters and automated vital registration desks to reduce waiting times for residents. ' +
    'Birth registration, residence verification, and social security allowance renewals are now processed within 24 hours when supporting documents are complete. ' +
    'Quarterly social security allowances are transferred directly into verified beneficiary bank accounts to prevent duplication and administrative delays. ' +
    'Ward committees also maintain an emergency relief fund of at least 5 percent of their annual budget to support families affected by seasonal floods or landslides.',

    /* 7. Education Quality and Technical Training Initiative */
    'The Ministry of Education has approved a 10-point quality enhancement plan aimed at strengthening public schools and expanding technical education nationwide. ' +
    'Textbooks for all primary and secondary grades are scheduled for complete distribution at least 15 days before the new academic session begins in Baisakh. ' +
    'Merit and need-based scholarships will support 2,500 students enrolled in computer engineering, agriculture, and health science diploma programs. ' +
    'In addition, 300 community schools will receive modern computer laboratories and high-speed connectivity to support practical digital literacy classes.',

    /* 8. Public Health Insurance and Hospital Standards */
    'The Ministry of Health and Population is upgrading emergency departments across all provincial hospitals to improve rapid response and maternal care services. ' +
    'Through the national health insurance program, enrolled families receive annual medical coverage up to 100,000 rupees at designated public and partner facilities. ' +
    'An automated claim verification portal has reduced hospital reimbursement turnaround from 45 days to less than 12 working days. ' +
    'District supply depots are monitored monthly to verify that all 98 essential medicines remain in stock and available free of charge at rural health posts.',

    /* 9. Clean Energy and Sustainable Infrastructure */
    'Nepal aims to expand its clean hydropower generation capacity by 5,000 megawatts over the next 5 years while strengthening domestic transmission networks. ' +
    'Improved grid reliability supports small industries, electric public transport, and clean cooking initiatives across both urban and rural municipalities. ' +
    'Environmental impact assessments are mandatory prior to construction so watershed areas, community forests, and local biodiversity remain protected. ' +
    'Public agencies are also adopting energy-efficient lighting and solar backup systems to reduce operating costs and maintain uninterrupted digital services.',

    /* 10. Civil Service Ethics, Audit and Good Governance */
    'The Office of the Auditor General has emphasized stronger internal controls and timely reconciliation of advances to reduce financial irregularities across ministries. ' +
    'Accounting officers are required to submit corrective action plans within 35 days of receiving audit observations and publish annual settlement statistics. ' +
    'Civil servants are expected to uphold impartiality, punctuality, and courteous conduct while executing official duties under the national code of ethics. ' +
    'Regular performance evaluations combine measurable service delivery targets with citizen feedback to promote meritocracy and institutional trust.',

    /* 11. Federal Fiscal Transfers and Local Budgeting */
    'Intergovernmental fiscal coordination has strengthened budget discipline across all 7 provinces and 753 local government units in recent fiscal years. ' +
    'Under statutory deadlines, municipal assemblies must table their annual policy and budget estimates by Asar 10 and approve them before the fiscal year closes. ' +
    'Transparent publication of revenue sharing formulas and conditional grants helps citizens track road, drinking water, and school construction outcomes. ' +
    'Integrated project banks now reduce overlapping tenders and encourage realistic multi-year capital planning across federal and local agencies.',

    /* 12. Disaster Preparedness and Early Warning Systems */
    'The National Disaster Risk Reduction and Management Authority has activated 24-hour emergency operation centers across all 77 districts ahead of the monsoon. ' +
    'Automated river telemetry stations and weather radar feeds transmit real-time flood alerts directly to municipal officials and community volunteers. ' +
    'Pre-positioned relief supplies, medical kits, and temporary shelter equipment are audited twice a year to ensure rapid deployment within 6 hours of an incident. ' +
    'Local disaster committees also conduct annual simulation drills in schools and public offices to strengthen community resilience.',

    /* 13. Digital Land Records and Cadastral Modernization */
    'Land revenue and survey offices have transitioned over 120 service counters to a centralized digital registry to simplify ownership transfers and parcel verification. ' +
    'Electronic deeds, biometric verification, and QR-coded tax receipts reduce manual paperwork while minimizing clerical disputes over boundary records. ' +
    'Municipalities are simultaneously updating land-use zoning maps to distinguish agricultural plains, residential corridors, and protected watershed areas. ' +
    'Encrypted offsite backups and audit trails safeguard historical cadastral ledgers against accidental loss or unauthorized alteration.',

    /* 14. Sustainable Tourism and Cultural Heritage */
    'Tourism authorities are promoting heritage trails, eco-lodges, and regional air connectivity to diversify visitor arrivals beyond major urban hubs. ' +
    'Conservation grants funded jointly by municipal tickets and federal allocations support seismic retrofitting of historic temples, courtyards, and museums. ' +
    'Licensed guides and homestay operators receive standardized hospitality, first-aid, and waste-management training to elevate service quality nationwide. ' +
    'Multilingual digital kiosks and cashless payment terminals at major entry gates further streamline ticketing and visitor safety registration.',

    /* 15. Financial Inclusion and Digital Payment Ecosystem */
    'Central bank directives have accelerated branchless banking, instant QR settlements, and interoperable mobile wallets across both metropolitan and rural markets. ' +
    'More than 70 percent of adult citizens now maintain active formal bank accounts, enabling direct remittance deposits and transparent pension disbursements. ' +
    'Concessional credit windows support small enterprises, women-led cooperatives, and commercial agriculture with simplified collateral documentation. ' +
    'Strict know-your-customer verification and consumer awareness campaigns remain vital to prevent phishing and unauthorized digital transactions.',

    /* 16. Highway Expansion and Road Safety Compliance */
    'The Department of Roads is upgrading major east-west highway corridors to four-lane standards with dedicated drainage, pedestrian bridges, and reflective signage. ' +
    'Mandatory vehicle fitness inspections, speed monitoring cameras, and digital license renewals are being expanded to lower traffic accident fatalities. ' +
    'Contractors must submit independent laboratory quality test reports for asphalt and concrete batches before interim payment certificates are approved. ' +
    'Routine maintenance funds managed through road boards help preserve newly paved rural access links throughout the rainy season.',

    /* 17. Labor Governance and Technical Skill Certification */
    'Labor offices have digitized work permits, welfare fund contributions, and insurance verification so migrant workers can complete approvals without intermediaries. ' +
    'Pre-departure orientation sessions cover workplace safety, legal rights, financial literacy, and embassy helpline contacts in destination countries. ' +
    'Domestically, vocational training centers certify thousands of youth annually in electrical wiring, plumbing, hospitality, and computer networking skills. ' +
    'Gradual enrollment of informal sector workers into the social security fund strengthens long-term pension and healthcare protection.',

    /* 18. Judicial Digitization and Access to Justice */
    'Courts across the country have deployed online cause lists, SMS hearing reminders, and searchable judgment archives to make legal proceedings more predictable. ' +
    'Case management software tracks filing timelines so routine civil petitions and commercial disputes are scheduled without avoidable administrative delays. ' +
    'Community mediation centers resolve thousands of minor neighborhood and property disagreements amicably each year, easing pressure on formal court dockets. ' +
    'Legal aid desks stationed at district courts provide free representation and document drafting assistance for low-income and vulnerable citizens.',

    /* 19. Community Forestry and Biodiversity Protection */
    'Community forest user groups manage more than 22,000 forest parcels nationwide, contributing to a remarkable recovery in national forest cover above 45 percent. ' +
    'Participatory management plans balance sustainable timber harvesting, medicinal herb collection, and wildlife corridor conservation along the foothills. ' +
    'Dry-season firebreaks, satellite hotspot monitoring, and trained local patrol teams help contain wildfires before they threaten nearby settlements. ' +
    'Revenue earned from community forestry is reinvested into local drinking water systems, rural trails, and primary school infrastructure.',

    /* 20. National Statistics and Evidence-Based Planning */
    'The National Statistics Office publishes regular demographic, labor force, and household living standard surveys to guide public policy and budget allocation. ' +
    'Open data portals provide machine-readable tables covering literacy, healthcare access, agricultural output, and digital connectivity down to the municipal level. ' +
    'Standardized data definitions across ministries allow planners to compare provincial progress accurately and identify underserved communities early. ' +
    'Periodic quality reviews ensure that published indicators remain impartial, timely, and aligned with international statistical frameworks.',

    /* 21. Public Service Digital Identity & Single Sign-On */
    'Government technology teams are rolling out a unified digital identity gateway so citizens can access tax filing, license renewal, and civil registration through a single verified account. ' +
    'Multi-factor authentication, session timeouts, and tamper-evident audit logs protect personal records against unauthorized intrusion across all connected ministries. ' +
    'Service counters also retain assisted offline workflows so elderly residents and citizens without smartphones experience zero barriers when completing essential paperwork. ' +
    'Quarterly uptime reports show that over 98 percent of online applications are now acknowledged automatically within 30 seconds of submission.',

    /* 22. Banking Supervision and Consumer Protection */
    'Financial regulators have strengthened onsite inspections and stress-testing standards for commercial banks and microfinance institutions serving rural households. ' +
    'Lenders must disclose effective interest rates, penalty schedules, and repayment calendars in plain language before any loan agreement is signed. ' +
    'Automated dispute resolution desks track card chargebacks and failed mobile transfers so affected customers receive timely refunds within 7 business days. ' +
    'Annual financial literacy workshops across 77 districts help small business owners recognize fraud schemes and manage seasonal cash flows responsibly.',

    /* 23. Municipal Waste Management and Recycling */
    'Growing metropolitan municipalities are introducing source-segregation programs that separate organic kitchen waste, recyclable plastics, and hazardous medical refuse at the household level. ' +
    'Composting plants convert biodegradable material into agricultural fertilizer for peri-urban farms, lowering landfill transport costs by nearly 35 percent each year. ' +
    'Digital route tracking monitors collection trucks in real time so ward supervisors can quickly address missed pickups and optimize fuel consumption. ' +
    'School eco-clubs and neighborhood committees run monthly awareness drives to promote reusable bags and responsible civic habits.',

    /* 24. Agricultural Supply Chains and Cold Storage */
    'Provincial agriculture directorates are co-financing modern cold storage warehouses and solar dryers near major highway junctions to curb post-harvest spoilage of vegetables and fruit. ' +
    'Farmers receive daily wholesale market price alerts via SMS so cooperatives can negotiate fairer rates directly with urban buyers and food processors. ' +
    'Soil testing vans visit rural wards before planting seasons to recommend balanced nutrient applications that protect long-term land fertility and lower input costs. ' +
    'Transparent subsidy rosters published online ensure that certified seeds and irrigation pumps reach eligible smallholder producers without delay.',

    /* 25. Cybersecurity Workforce and Incident Response */
    'Public agencies have established a coordinated incident response network linking departmental IT officers with the national cybersecurity operations center around the clock. ' +
    'Routine vulnerability scans, encrypted offsite backups, and simulated phishing drills prepare administrative staff to detect suspicious attachments before data loss occurs. ' +
    'Standard procurement clauses now require software vendors to patch critical security defects within 72 hours and document third-party library dependencies clearly. ' +
    'Annual fellowship placements train 150 young engineers in network defense, cloud resilience, and open-source auditing.',

    /* 26. Renewable Transport and Urban Air Quality */
    'City planners are expanding electric bus corridors, dedicated cycling lanes, and fast-charging hubs to cut diesel emissions along congested urban ring roads. ' +
    'Automated air quality sensors mounted at schools and hospitals publish hourly particulate readings on public dashboards so residents can plan outdoor activities safely. ' +
    'Periodic emission inspections verify that commercial fleets meet national standards before annual route permits are renewed by transport offices. ' +
    'Shifting short daily trips to clean public transit lowers fuel import bills while creating quieter, healthier neighborhoods for families.',

    /* 27. Vocational Certification and Workplace Safety */
    'National skill testing boards have updated competency standards across 40 technical trades including solar installation, refrigeration repair, hospitality management, and network cabling. ' +
    'Practical examinations combine hands-on troubleshooting with mandatory occupational safety assessments covering protective gear, electrical isolation, and emergency first aid. ' +
    'Graduates receive verifiable digital certificates carrying QR codes that employers can authenticate instantaneously during hiring and contract reviews. ' +
    'Partnerships with industrial associations align training curricula closely with real labor demand across manufacturing and service sectors.',

    /* 28. Emergency Communications and Rural Resilience */
    'Disaster management authorities have installed dual-power repeater towers and satellite fallback terminals in high-altitude districts to maintain communications during severe monsoon storms. ' +
    'Pre-recorded multilingual alert templates allow local officials to broadcast evacuation instructions across radio, mobile networks, and community sirens within minutes. ' +
    'Updated household vulnerability maps help rescue teams prioritize assistance for clinics, remote bridges, and families with elderly or disabled members. ' +
    'Post-event review workshops document lessons learned so future response plans become faster, clearer, and better coordinated.'
  ];

  root.NT = root.NT || {};
  root.NT.PSC_SENTENCES = PSC_SENTENCES;
  root.NT.PSC_PASSAGES = PSC_PASSAGES;
  root.NT.ENGLISH_PSC_PASSAGES = ENGLISH_PSC_PASSAGES;
})(typeof window !== 'undefined' ? window : globalThis);
