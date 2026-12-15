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
    'स्थानीय तहले २०८२ सालभित्र सबै घरधुरीमा विद्युत् पहुँच पुर्याउने लक्ष्य राखेको छ।'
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
    'नागरिक बडापत्रको पूर्ण पालना गरी समयमै सेवा प्रदान गर्नु प्रत्येक राष्ट्रसेवक कर्मचारीको प्रमुख कर्तव्य हो।'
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
    'Regular performance evaluations combine measurable service delivery targets with citizen feedback to promote meritocracy and institutional trust.'
  ];

  root.NT = root.NT || {};
  root.NT.PSC_SENTENCES = PSC_SENTENCES;
  root.NT.PSC_PASSAGES = PSC_PASSAGES;
  root.NT.ENGLISH_PSC_PASSAGES = ENGLISH_PSC_PASSAGES;
})(typeof window !== 'undefined' ? window : globalThis);
