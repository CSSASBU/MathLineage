(function () {
  "use strict";

  const DATA = window.MATH_LINEAGE_DATA;
  if (!DATA || !Array.isArray(DATA.families) || !DATA.meta) {
    document.body.innerHTML =
      '<div style="padding:40px;font-family:Tahoma,sans-serif;text-align:center;direction:rtl;">خطا در بارگذاری داده‌ها (فایل <code>data.js</code> یافت نشد یا معتبر نیست).</div>';
    return;
  }

  const META = DATA.meta;
  const FAMILIES = DATA.families;
  const COHORTS = META.cohorts;

  const COHORT_COLORS = {
    "405": { bg: "#FDE8E7", fg: "#991B1B", dot: "#C8322B", border: "#F3B4B0" },
    "404": { bg: "#DCF2E7", fg: "#145338", dot: "#1C6648", border: "#9FD4BA" },
    "403": { bg: "#DCEEFA", fg: "#144A75", dot: "#2478B5", border: "#A0CCEB" },
    "402": { bg: "#ECE2F5", fg: "#522378", dot: "#7C44A6", border: "#CCB0E4" },
    "401": { bg: "#FCE7F3", fg: "#9D174D", dot: "#DB2777", border: "#F4B6D4" },
    "400": { bg: "#FFEDD5", fg: "#9A3412", dot: "#D96426", border: "#F6B984" },
    "99":  { bg: "#ECE4DB", fg: "#4A3525", dot: "#6B4E37", border: "#C5B19D" },
  };
  const DEFAULT_COLOR = { bg: "#E0ECF4", fg: "#365246", dot: "#577367", border: "#AEC4D4" };

  const HOUSE_BIOS = {
    "اویلر": ["لئونارد اویلر", "ریاضی‌دان سوئیسی؛ پیشگام نظریه گراف، آنالیز و توپولوژی"],
    "گاوس": ["کارل فریدریش گاوس", "شاهزاده ریاضی‌دانان؛ خالق توزیع نرمال و نظریه نوین اعداد"],
    "تورینگ": ["آلن تورینگ", "پدر علوم کامپیوتر و هوش مصنوعی؛ طراح ماشین تورینگ"],
    "ریمان": ["برنهارت ریمان", "ریاضی‌دان آلمانی؛ بنیان‌گذار هندسه ریمانی و فرضیه ریمان"],
    "نیوتن": ["آیزاک نیوتن", "فیزیک‌دان و ریاضی‌دان انگلیسی؛ هم‌بنیان‌گذار حساب دیفرانسیل و انتگرال"],
    "اقلیدس": ["اقلیدس", "پدر هندسه؛ نویسنده کتاب جاودانه اصول"],
    "فرما": ["پیر دو فرما", "ریاضی‌دان فرانسوی؛ بنیان‌گذار نظریه مدرن اعداد و قضیه آخر فرما"],
    "فیبوناچی": ["لئوناردو فیبوناچی", "ریاضی‌دان ایتالیایی؛ معرف اعداد هندو-عربی به اروپا و دنباله فیبوناچی"],
    "کوشی": ["آگوستن لویی کوشی", "ریاضی‌دان فرانسوی؛ پایه‌گذار دقت صوری در آنالیز حقیقی و مختلط"],
    "فوریه": ["ژوزف فوریه", "ریاضی‌دان و فیزیک‌دان فرانسوی؛ ابداع‌کننده سری و تبدیل فوریه"],
    "لاپلاس": ["پیر سیمون لاپلاس", "ریاضی‌دان و اخترشناس فرانسوی؛ خالق تبدیل لاپلاس و نظریه احتمال کلاسیک"],
    "شانون": ["کلود شانون", "پدر نظریه اطلاعات؛ بنیان‌گذار طراحی مدارهای دیجیتال"],
    "دیکسترا": ["ادسخر دیکسترا", "دانشمند کامپیوتر هلندی؛ خالق الگوریتم کوتاه‌ترین مسیر"],
    "نوتر": ["امی نوتر", "ریاضی‌دان آلمانی؛ بنیان‌گذار جبر مجرد نوین و قضیه نوتر"],
    "لاولیس": ["ایدا لاولیس", "ریاضی‌دان انگلیسی و نخستین برنامه‌نویس تاریخ"],
    "بیز": ["توماس بیز", "آماردان و ریاضی‌دان انگلیسی؛ خالق قضیه و استنباط بیزی"],
    "کلموگروف": ["آندری کلموگروف", "ریاضی‌دان روسی؛ بنیان‌گذار اصول موضوعی نظریه احتمال"],
    "هیلبرت": ["داوید هیلبرت", "ریاضی‌دان آلمانی؛ معرف فضاهای هیلبرت و ۲۳ مسئله قرن بیستم"],
    "پوانکاره": ["آنری پوانکاره", "ریاضی‌دان فرانسوی؛ بنیان‌گذار توپولوژی جبری و نظریه آشوب"],
    "گالوا": ["اواریست گالوا", "ریاضی‌دان فرانسوی؛ خالق نظریه گروه‌ها و نظریه گالوا"],
    "گودل": ["کورت گودل", "منطق‌دان اتریشی؛ خالق قضایای ناتمامیت در منطق ریاضی"],
    "فون نویمان": ["جان فون نویمان", "ریاضی‌دان مجاری-آمریکایی؛ معمار رایانه مدرن و نظریه بازی‌ها"],
    "رامانوجان": ["سرینیواسا رامانوجان", "نابغه ریاضی هند؛ خالق فرمول‌های شگفت‌انگیز در نظریه اعداد و سری‌ها"],
    "کنوث": ["دونالد کنوث", "دانشمند کامپیوتر آمریکایی؛ نویسنده «هنر برنامه‌نویسی» و خالق TeX"],
    "اردوش": ["پال اردوش", "ریاضی‌دان پرکار مجارستانی؛ پیشگام ترکیبیات و نظریه گراف"],
    "لاگرانژ": ["ژوزف لویی لاگرانژ", "ریاضی‌دان ایتالیایی-فرانسوی؛ پایه‌گذار مکانیک تحلیلی و حساب تغییرات"],
    "لایبنیتس": ["گوتفرید ویلهلم لایبنیتس", "ریاضی‌دان و فیلسوف آلمانی؛ هم‌بنیان‌گذار حساب دیفرانسیل و سیستم دودویی"],
    "دکارت": ["رنه دکارت", "فیلسوف و ریاضی‌دان فرانسوی؛ بنیان‌گذار هندسه تحلیلی و دستگاه دکارتی"],
    "پاسکال": ["بلز پاسکال", "ریاضی‌دان فرانسوی؛ از بنیان‌گذاران نظریه احتمال و مثلث پاسکال"],
    "ارشمیدس": ["ارشمیدس", "بزرگ‌ترین ریاضی‌دان و مهندس باستان؛ پیشگام محاسبه مساحت و عدد پی"],
    "فیثاغورس": ["فیثاغورس", "ریاضی‌دان و فیلسوف یونان باستان؛ مشهور به قضیه فیثاغورس"],
    "کانتور": ["گئورگ کانتور", "ریاضی‌دان آلمانی؛ بنیان‌گذار نظریه مجموعه‌ها و مفهوم بی‌نهایت‌های متمایز"],
    "مارکوف": ["آندری مارکوف", "ریاضی‌دان روسی؛ خالق زنجیره‌های مارکوف در فرآیندهای تصادفی"],
    "پواسون": ["سیمون دنیس پواسون", "ریاضی‌دان فرانسوی؛ طراح توزیع پواسون و معادله پواسون"],
    "برنولی": ["یاکوب برنولی", "ریاضی‌دان سوئیسی؛ از پیشگامان حساب تغییرات و قانون اعداد بزرگ"],
    "چبیشف": ["پافنوتی چبیشف", "ریاضی‌دان روسی؛ خالق نامساوی چبیشف و پیشگام نظریه احتمال"],
    "یاکوبی": ["کارل گوستاف یاکوب یاکوبی", "ریاضی‌دان آلمانی؛ معرف دترمینان ژاکوبین و توابع بیضوی"],
    "لژاندر": ["آدرین-ماری لژاندر", "ریاضی‌دان فرانسوی؛ خالق چندجمله‌ای‌های لژاندر و روش کمترین مربعات"],
    "دیریکله": ["پیتر گوستاو لژون دیریکله", "ریاضی‌دان آلمانی؛ پیشگام نظریه تحلیلی اعداد و سری دیریکله"],
    "ددکیند": ["ریشارد ددکیند", "ریاضی‌دان آلمانی؛ سازنده دقیق اعداد حقیقی با برش‌های ددکیند"],
    "وایرشتراس": ["کارل وایرشتراس", "پدر آنالیز نوین؛ تدوین‌کننده تعریف اپسیلون-دلتای حد"],
    "لبگ": ["آنری لبگ", "ریاضی‌دان فرانسوی؛ خالق نظریه اندازه و انتگرال لبگ"],
    "باناخ": ["استفان باناخ", "ریاضی‌دان لهستانی؛ بنیان‌گذار آنالیز تابعی و فضاهای باناخ"],
    "مندل‌بروت": ["بنوا مندل‌بروت", "ریاضی‌دان فرانسوی-لهستانی؛ پدر هندسه فراکتال"],
    "موبیوس": ["آگوست فردیناند موبیوس", "ریاضی‌دان آلمانی؛ کاشف نوار یک‌رویه موبیوس و تابع موبیوس"],
    "تالس": ["تالس میلتوسی", "ریاضی‌دان و فیلسوف یونانی؛ پیشگام استدلال هندسی و قضیه تالس"],
    "بول": ["جرج بول", "ریاضی‌دان انگلیسی؛ خالق جبر بول و پایه منطق دیجیتال"],
    "چرچ": ["آلونزو چرچ", "منطق‌دان آمریکایی؛ خالق حساب لاندا و قضیه چرچ-تورینگ"],
    "هاپر": ["گریس هاپر", "پیشگام علوم کامپیوتر آمریکا؛ خالق نخستین کامپایلر"],
    "توروالدز": ["لینوس توروالدز", "مهندس نرم‌افزار فنلاندی؛ خالق هسته لینوکس و گیت"],
    "ریچی": ["دنیس ریچی", "دانشمند کامپیوتر آمریکایی؛ خالق زبان C و هم‌بنیان‌گذار یونیکس"],
    "لامپورت": ["لزلی لامپورت", "دانشمند کامپیوتر آمریکایی؛ پیشگام سیستم‌های توزیع‌شده و خالق LaTeX"],
    "تارژان": ["رابرت تارژان", "دانشمند کامپیوتر آمریکایی؛ خالق الگوریتم‌های بنیادی گراف و داده‌ساختارها"],
    "کوک": ["استیون کوک", "دانشمند کامپیوتر آمریکایی؛ پایه‌گذار نظریه NP-کامل بودن"],
    "کارپ": ["ریچارد کارپ", "دانشمند کامپیوتر آمریکایی؛ معرف ۲۱ مسئله کلاسیک NP-کامل"],
    "ریوست": ["رونالد ریوست", "رمزنگار آمریکایی؛ از طراحان الگوریتم رمزنگاری RSA"],
    "شامیر": ["آدی شامیر", "رمزنگار اسرائیلی؛ از طراحان RSA و طرح تقسیم راز"],
    "آدلمن": ["لئونارد آدلمن", "دانشمند کامپیوتر آمریکایی؛ از طراحان RSA و پیشگام رایانش DNA"],
    "دیفی": ["ویتفیلد دیفی", "رمزنگار آمریکایی؛ هم‌بنیان‌گذار رمزنگاری کلید عمومی و تبادل کلید دیفی-هلمن"],
    "هلمن": ["مارتین هلمن", "رمزنگار آمریکایی؛ هم‌بنیان‌گذار پروتکل تبادل کلید دیفی-هلمن"],
    "کالمن": ["رودلف کالمن", "مهندس و ریاضی‌دان مجاری-آمریکایی؛ خالق فیلتر کالمن"],
    "نش": ["جان فوربز نش", "ریاضی‌دان آمریکایی؛ خالق تعادل نش در نظریه بازی‌ها"],
    "بلمن": ["ریچارد بلمن", "ریاضی‌دان کاربردی آمریکایی؛ بنیان‌گذار برنامه‌نویسی پویا"],
    "دانتزیگ": ["جرج دانتزیگ", "ریاضی‌دان آمریکایی؛ خالق الگوریتم سیمپلکس در بهینه‌سازی خطی"],
    "پیرسون": ["کارل پیرسون", "آماردان انگلیسی؛ بنیان‌گذار آمار ریاضی نوین و ضریب همبستگی"],
    "فیشر": ["رونالد فیشر", "آماردان انگلیسی؛ پیشگام طراحی آزمایش‌ها، ANOVA و درست‌نمایی ماکزیمم"],
    "نیمن": ["یرژی نیمن", "آماردان لهستانی-آمریکایی؛ هم‌بنیان‌گذار آزمون فرض و بازه اطمینان"],
    "توکی": ["جان توکی", "آماردان آمریکایی؛ خالق نمودار جعبه‌ای و الگوریتم تبدیل سریع فوریه (FFT)"],
    "والد": ["آبراهام والد", "ریاضی‌دان و آماردان؛ پیشگام نظریه تصمیم آماری و تحلیل متوالی"],
    "مکلورن": ["کالین مکلورن", "ریاضی‌دان اسکاتلندی؛ معرف سری مکلورن در حساب دیفرانسیل"],
    "تیلور": ["بروک تیلور", "ریاضی‌دان انگلیسی؛ خالق بسط سری تیلور برای تقریب توابع"],
    "رول": ["میشل رول", "ریاضی‌دان فرانسوی؛ معرف قضیه رول و نماد امروزی ریشه nام"],
    "هوپیتال": ["گیوم دو لوپیتال", "ریاضی‌دان فرانسوی؛ مؤلف نخستین کتاب حساب دیفرانسیل و قاعده هوپیتال"],
    "کرامر": ["گابریل کرامر", "ریاضی‌دان سوئیسی؛ خالق قاعده کرامر برای حل دستگاه‌های خطی"],
    "کیلی": ["آرتور کیلی", "ریاضی‌دان انگلیسی؛ از پایه‌گذاران جبر ماتریسی و نظریه گروه‌ها"],
    "همیلتون": ["ویلیام روآن همیلتون", "ریاضی‌دان ایرلندی؛ کاشف چهارگان‌ها و مکانیک همیلتونی"],
    "گراسمان": ["هرمان گراسمان", "ریاضی‌دان آلمانی؛ پیشگام جبر خطی و جبر خارجی"],
    "وایل": ["هرمان وایل", "ریاضی‌دان آلمانی؛ پیشگام نظریه نمایش، تقارن و هندسه دیفرانسیل"],
    "گروتندیک": ["الکساندر گروتندیک", "ریاضی‌دان فرانسوی؛ انقلابی‌ترین چهره هندسه جبری قرن بیستم"],
    "آتیا": ["مایکل آتیا", "ریاضی‌دان بریتانیایی؛ هم‌بنیان‌گذار K-نظریه و قضیه شاخص آتیا-سینگر"],
    "میلنور": ["جان میلنور", "ریاضی‌دان آمریکایی؛ پیشگام توپولوژی دیفرانسیل و کاشف کره‌های عجیب"],
    "تائو": ["ترنس تائو", "ریاضی‌دان استرالیایی-آمریکایی؛ پیشگام آنالیز هارمونیک و نظریه اعداد"],
    "پرلمان": ["گریگوری پرلمان", "ریاضی‌دان روسی؛ اثبات‌کننده حدس پوانکاره"],
    "وایلز": ["اندرو وایلز", "ریاضی‌دان انگلیسی؛ اثبات‌کننده قضیه آخر فرما پس از ۳۵۸ سال"],
    "کووالفسکایا": ["سوفیا کووالفسکایا", "ریاضی‌دان روسی؛ نخستین زن دارنده دکتری ریاضی نوین و پیشگام معادلات دیفرانسیل"],
    "ژرمن": ["سوفی ژرمن", "ریاضی‌دان فرانسوی؛ پیشگام نظریه کشسانی و اعداد اول سوفی ژرمن"],
    "هیپاتیا": ["هیپاتیا", "ریاضی‌دان و فیلسوف اسکندریه؛ نخستین ریاضی‌دان زن شناخته‌شده تاریخ"],
    "ببج": ["چارلز ببج", "ریاضی‌دان انگلیسی؛ طراح موتور تحلیلی و پدر مفهوم کامپیوتر"],
    "پیکار": ["شارل امیل پیکار", "ریاضی‌دان فرانسوی؛ خالق قضایای یکتایی معادلات دیفرانسیل"],
    "لیوویل": ["ژوزف لیوویل", "ریاضی‌دان فرانسوی؛ نخستین اثبات‌کننده وجود اعداد متعالی"],
    "بسل": ["فریدریش بسل", "ریاضی‌دان و اخترشناس آلمانی؛ معرف توابع بسل در فیزیک ریاضی"],
    "هرمیت": ["شارل هرمیت", "ریاضی‌دان فرانسوی؛ اثبات‌کننده متعالی بودن عدد e و ماتریس‌های هرمیتی"],
    "تورستون": ["ویلیام تورستون", "ریاضی‌دان آمریکایی؛ پیشگام توپولوژی کم‌بُعد و نظریه هندسی‌سازی"],
    "مورس": ["مارستون مورس", "ریاضی‌دان آمریکایی؛ بنیان‌گذار نظریه مورس در توپولوژی دیفرانسیل"],
    "مینکوفسکی": ["هرمان مینکوفسکی", "ریاضی‌دان آلمانی؛ معرفی‌کننده فضازمان مینکوفسکی و هندسه اعداد"],
    "کرونکر": ["لئوپولد کرونکر", "ریاضی‌دان آلمانی؛ معرف دلتا و ضرب کرونکر در جبر خطی"],
    "آبل": ["نیلس هنریک آبل", "ریاضی‌دان نروژی؛ اثبات‌کننده حل‌ناپذیری معادله درجه پنج و گروه‌های آبلی"],
    "سوبولف": ["سرگئی سوبولف", "ریاضی‌دان روسی؛ بنیان‌گذار فضاهای سوبولف در معادلات دیفرانسیل جزئی"],
    "لورنتس": ["ادوارد لورنتس", "ریاضی‌دان و هواشناس آمریکایی؛ پدر نظریه آشوب و جاذب لورنتس"],
    "استوکس": ["جرج گابریل استوکس", "ریاضی‌دان و فیزیک‌دان ایرلندی؛ خالق قضیه استوکس و معادلات ناویر-استوکس"],
    "گرین": ["جرج گرین", "ریاضی‌دان انگلیسی؛ خالق قضیه گرین و تابع گرین در آنالیز برداری"],
    "سلبرگ": ["آتله سلبرگ", "ریاضی‌دان نروژی؛ پیشگام نظریه تحلیلی اعداد و فرمول اثر سلبرگ"],
    "توران": ["پال توران", "ریاضی‌دان مجارستانی؛ بنیان‌گذار نظریه اکسترمال گراف"],
    "رمزی": ["فرانک رمزی", "ریاضی‌دان انگلیسی؛ خالق نظریه رمزی در ترکیبیات"],
    "پولیا": ["جرج پولیا", "ریاضی‌دان مجارستانی؛ نویسنده کتاب کلاسیک «چگونه مسئله را حل کنیم»"],
    "استرلینگ": ["جیمز استرلینگ", "ریاضی‌دان اسکاتلندی؛ خالق تقریب فاکتوریل و اعداد استرلینگ"],
    "مواور": ["آبراهام دو مواور", "ریاضی‌دان فرانسوی؛ خالق فرمول دو مواور در اعداد مختلط"],
    "راسل": ["برتراند راسل", "فیلسوف و منطق‌دان بریتانیایی؛ کاشف پارادوکس راسل و مؤلف مبادی ریاضیات"],
    "فرگه": ["گوتلوب فرگه", "منطق‌دان آلمانی؛ بنیان‌گذار منطق محمولات و فلسفه تحلیلی"],
    "تارسکی": ["آلفرد تارسکی", "منطق‌دان لهستانی-آمریکایی؛ پیشگام نظریه مدل و تعریف صوری صدق"],
    "کلینی": ["استیون کول کلینی", "منطق‌دان آمریکایی؛ خالق نظریه محاسبه‌پذیری و ستاره کلینی"],
    "باکوس": ["جان باکوس", "دانشمند کامپیوتر آمریکایی؛ طراح زبان فرترن و نماد BNF"],
    "ویرت": ["نیکلاوس ویرت", "دانشمند کامپیوتر سوئیسی؛ طراح زبان پاسکال و پیشگام برنامه‌نویسی ساخت‌یافته"],
    "هوار": ["تونی هوار", "دانشمند کامپیوتر انگلیسی؛ خالق الگوریتم مرتب‌سازی سریع (Quicksort)"],
    "مک‌کارتی": ["جان مک‌کارتی", "دانشمند کامپیوتر آمریکایی؛ ابداع‌کننده اصطلاح هوش مصنوعی و زبان Lisp"],
    "مینسکی": ["ماروین مینسکی", "دانشمند علوم شناختی آمریکا؛ از بنیان‌گذاران آزمایشگاه هوش مصنوعی MIT"],
    "هینتون": ["جفری هینتون", "پدرخوانده یادگیری عمیق؛ برنده نوبل فیزیک و جایزه تورینگ"],
    "بنجیو": ["یوشوا بنجیو", "دانشمند کامپیوتر کانادایی؛ از پیشگامان یادگیری عمیق و برنده تورینگ"],
    "لکان": ["یان لکان", "دانشمند کامپیوتر فرانسوی؛ خالق شبکه‌های عصبی کانولوشنال (CNN)"],
    "واپنیک": ["ولادیمیر واپنیک", "آماردان روسی؛ هم‌بنیان‌گذار ماشین بردار پشتیبان (SVM) و نظریه یادگیری آماری"],
    "افرون": ["بردلی افرون", "آماردان آمریکایی؛ ابداع‌کننده روش بازنمونه‌گیری بوت‌استرپ"],
    "کاکس": ["دیوید کاکس", "آماردان بریتانیایی؛ طراح مدل رگرسیون بقا (کاکس)"],
    "هافمن": ["دیوید هافمن", "دانشمند کامپیوتر آمریکایی؛ ابداع‌کننده کدگذاری هافمن برای فشرده‌سازی"],
    "لمپل": ["آبراهام لمپل", "دانشمند کامپیوتر؛ از خالقان الگوریتم‌های فشرده‌سازی LZ77 و LZ78"],
    "فلوید": ["رابرت فلوید", "دانشمند کامپیوتر آمریکایی؛ هم‌بنیان‌گذار الگوریتم کوتاه‌ترین مسیر فلوید-وارشال"],
    "وارشال": ["استیون وارشال", "دانشمند کامپیوتر آمریکایی؛ هم‌بنیان‌گذار الگوریتم بستار متعدی و فلوید-وارشال"],
    "پریم": ["رابرت پریم", "ریاضی‌دان و دانشمند کامپیوتر؛ طراح الگوریتم پریم برای درخت پوشای کمینه"],
    "کروسکال": ["جوزف کروسکال", "ریاضی‌دان و آماردان آمریکایی؛ طراح الگوریتم کروسکال برای درخت پوشای کمینه"],
    "هاردی": ["گادفری هارولد هاردی", "ریاضی‌دان انگلیسی؛ پیشگام آنالیز، نظریه اعداد و کاشف رامانوجان"],
    "ایتو": ["کیوشی ایتو", "ریاضی‌دان ژاپنی؛ بنیان‌گذار حساب تصادفی و لم ایتو"],
    "هاوسدورف": ["فلیکس هاوسدورف", "ریاضی‌دان آلمانی؛ بنیان‌گذار توپولوژی عمومی و فضاهای هاوسدورف"],
    "کلاین": ["فلیکس کلاین", "ریاضی‌دان آلمانی؛ معرفی‌کننده بطری کلاین و برنامه ارلانگن"],
    "هویگنس": ["کریستیان هویگنس", "فیزیک‌دان و ریاضی‌دان هلندی؛ پیشگام نظریه احتمال و موج‌شناسی"],
    "کاردانو": ["جرولامو کاردانو", "ریاضی‌دان ایتالیایی؛ پیشگام حل معادله درجه سه و اعداد مختلط"],
  };

  function getCohortColor(cohort) {
    return COHORT_COLORS[cohort] || DEFAULT_COLOR;
  }

  function getCohortClass(cohort) {
    return COHORT_COLORS[cohort] ? "cohort-" + cohort : "cohort-default";
  }

  const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  function toFa(value) {
    return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
  }

  function cohortYearNum(cohort) {
    const s = String(cohort);
    return s.length === 2 ? Number("13" + s) : Number("14" + s);
  }

  function normalizeFa(str) {
    return String(str || "")
      .replace(/ي/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/ئ/g, "ی")
      .replace(/[آأإ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/[\u064b-\u065f\u0670]/g, "")
      .replace(/\u200c/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getFamilyShortName(fam) {
    return fam && fam.name ? fam.name : toFa(fam.id);
  }

  function getFamilyLabel(fam) {
    return fam && fam.name ? `خاندان ${fam.name}` : `خانواده ${toFa(fam.id)}`;
  }

  function getNewestMember(fam) {
    for (const c of COHORTS) {
      const names = fam.members[c];
      if (names && names.length > 0) return { cohort: c, name: names[0] };
    }
    return null;
  }

  const FAMILY_MAP = new Map();
  const STUDENT_INDEX = [];

  for (const fam of FAMILIES) {
    FAMILY_MAP.set(fam.id, fam);
    for (const c of COHORTS) {
      const names = fam.members[c];
      if (!names) continue;
      for (const name of names) {
        STUDENT_INDEX.push({
          name,
          norm: normalizeFa(name),
          cohort: c,
          cohortNum: cohortYearNum(c),
          familyId: fam.id,
        });
      }
    }
  }
  STUDENT_INDEX.sort((a, b) => b.cohortNum - a.cohortNum || a.name.localeCompare(b.name, "fa"));

  function isPlacedMember(family, cohort, name) {
    return Boolean(
      family &&
      family.placed &&
      Array.isArray(family.placed[cohort]) &&
      family.placed[cohort].includes(name)
    );
  }

  // 0 = host family, 1+ = merged pair, -1 = placed
  function getMemberGroup(family, cohort, name) {
    if (isPlacedMember(family, cohort, name)) return -1;
    if (family && family.groups && typeof family.groups[name] === "number") {
      return family.groups[name];
    }
    return 0;
  }

  function computeRole(memberCohort, selectedCohort, family, isSelectedExact, memberName, selectedName) {
    if (isSelectedExact) return { label: "شما", isAdoptive: false, kind: "self" };

    const memberGroup = getMemberGroup(family, memberCohort, memberName);
    const selectedGroup = getMemberGroup(family, selectedCohort, selectedName);
    const isAdoptive = memberGroup === -1 || selectedGroup === -1 || memberGroup !== selectedGroup;
    const memberIsAdoptedChild =
      memberGroup === -1 || (selectedGroup === 0 && memberGroup > 0);

    if (memberCohort === selectedCohort) {
      return { label: isAdoptive ? "همزاد" : "هم‌ورودی", isAdoptive, kind: "peer" };
    }
    const activeAsc = Object.keys(family.members).sort((a, b) => cohortYearNum(a) - cohortYearNum(b));
    const selIdx = activeAsc.indexOf(selectedCohort);
    const memIdx = activeAsc.indexOf(memberCohort);
    const stepDiff = memIdx - selIdx;

    if (stepDiff < 0) {
      const d = Math.abs(stepDiff);
      const ancKind = isAdoptive ? "adoptive" : "ancestor";
      if (isAdoptive) {
        if (d === 1) return { label: "والد ناتنی", isAdoptive, kind: ancKind };
        if (d === 2) return { label: "جد ناتنی", isAdoptive, kind: ancKind };
        if (d === 3) return { label: "فرجد ناتنی", isAdoptive, kind: ancKind };
        if (d === 4) return { label: "نیای ناتنی", isAdoptive, kind: ancKind };
        if (d === 5) return { label: "جد اعلای ناتنی", isAdoptive, kind: ancKind };
        if (d === 6) return { label: "سرنیای ناتنی", isAdoptive, kind: ancKind };
        return { label: `نیای ناتنی نسل ${toFa(d)}`, isAdoptive, kind: ancKind };
      }
      if (d === 1) return { label: "والد", isAdoptive, kind: ancKind };
      if (d === 2) return { label: "جد", isAdoptive, kind: ancKind };
      if (d === 3) return { label: "فرجد", isAdoptive, kind: ancKind };
      if (d === 4) return { label: "نیا", isAdoptive, kind: ancKind };
      if (d === 5) return { label: "جد اعلا", isAdoptive, kind: ancKind };
      if (d === 6) return { label: "سرنیا", isAdoptive, kind: ancKind };
      return { label: `نیای نسل ${toFa(d)}`, isAdoptive, kind: ancKind };
    }
    const d = stepDiff;
    const descKind = isAdoptive ? "adoptive" : "descendant";
    if (isAdoptive) {
      if (d === 1) return { label: memberIsAdoptedChild ? "فرزندخوانده" : "فرزند ناتنی", isAdoptive, kind: descKind };
      if (d === 2) return { label: memberIsAdoptedChild ? "نوه‌خوانده" : "نوه ناتنی", isAdoptive, kind: descKind };
      if (d === 3) return { label: "نتیجه ناتنی", isAdoptive, kind: descKind };
      if (d === 4) return { label: "نبیره ناتنی", isAdoptive, kind: descKind };
      if (d === 5) return { label: "ندیده ناتنی", isAdoptive, kind: descKind };
      if (d === 6) return { label: "کلوخ‌انداز ناتنی", isAdoptive, kind: descKind };
      return { label: `نسل ${toFa(d)} ناتنی`, isAdoptive, kind: descKind };
    }
    if (d === 1) return { label: "فرزند", isAdoptive, kind: descKind };
    if (d === 2) return { label: "نوه", isAdoptive, kind: descKind };
    if (d === 3) return { label: "نتیجه", isAdoptive, kind: descKind };
    if (d === 4) return { label: "نبیره", isAdoptive, kind: descKind };
    if (d === 5) return { label: "ندیده", isAdoptive, kind: descKind };
    if (d === 6) return { label: "کلوخ‌انداز", isAdoptive, kind: descKind };
    return { label: `نسل ${toFa(d)} پایین‌تر`, isAdoptive, kind: descKind };
  }

  const CARDS_PER_PAGE = 50;
  const state = {
    query: "",
    normQuery: "",
    view: window.innerWidth <= 680 ? "cards" : "table",
    cardsPage: 1,
    activeSuggestionIdx: -1,
    currentSuggestions: [],
    modalFamilyId: null,
    modalCohort: null,
    modalName: null,
    lastFocused: null,
    suppressSuggestionsOnFocus: false,
  };

  const el = {
    pageTitle: document.getElementById("page-title"),
    pageSubtitle: document.getElementById("page-subtitle"),
    printTitle: document.getElementById("print-title"),
    printMeta: document.getElementById("print-meta"),
    statsRow: document.getElementById("stats-row"),
    searchWrapper: document.querySelector(".search-wrapper"),
    searchInput: document.getElementById("search-input"),
    searchClear: document.getElementById("search-clear"),
    suggestions: document.getElementById("search-suggestions"),
    snowToggleBtn: document.getElementById("snow-toggle-btn"),
    musicToggleBtn: document.getElementById("music-toggle-btn"),
    snowCanvas: document.getElementById("snow-canvas"),
    treeStarTrigger: document.getElementById("tree-star-trigger"),
    viewTableBtn: document.getElementById("view-table-btn"),
    viewCardsBtn: document.getElementById("view-cards-btn"),
    tableView: document.getElementById("table-view"),
    tableHead: document.getElementById("table-head"),
    tableBody: document.getElementById("table-body"),
    cardsView: document.getElementById("cards-view"),
    cardsGrid: document.getElementById("cards-grid"),
    cardsPagination: document.getElementById("cards-pagination"),
    emptyState: document.getElementById("empty-state"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    modal: document.getElementById("lineage-modal"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    modalFamilyBadge: document.getElementById("modal-family-badge"),
    modalGenBadge: document.getElementById("modal-gen-badge"),
    modalTitle: document.getElementById("modal-title"),
    modalSubtitle: document.getElementById("modal-subtitle"),
    modalBioBar: document.getElementById("modal-bio-bar"),
    modalBioName: document.getElementById("modal-bio-name"),
    modalBioDesc: document.getElementById("modal-bio-desc"),
    modalBioLink: document.getElementById("modal-bio-link"),
    modalTimeline: document.getElementById("modal-timeline"),
    downloadCardBtn: document.getElementById("download-card-btn"),
    copyTextBtn: document.getElementById("copy-text-btn"),
    copyLinkBtn: document.getElementById("copy-link-btn"),
    hnyOverlay: document.getElementById("hny-overlay"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;
  function showToast(msg, opts) {
    const isFestive = Boolean(opts && opts.festive);
    const duration = (opts && opts.duration) || 2600;
    el.toast.textContent = msg;
    el.toast.classList.toggle("is-festive", isFestive);
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
      el.toast.classList.remove("is-festive");
    }, duration);
  }

  function renderHeader() {
    el.pageTitle.textContent = META.title;
    el.pageSubtitle.textContent = META.subtitle;
    el.printTitle.textContent = `${META.title} — ${META.subtitle}`;
    el.printMeta.textContent = `${toFa(META.totalStudents)} دانشجو · ${toFa(META.totalFamilies)} خانواده · طولانی‌ترین سلسله: ${toFa(META.maxGenerations)} نسل`;

    el.statsRow.innerHTML = [
      `<span class="stat-item"><strong>${toFa(META.totalStudents)}</strong> دانشجو</span>`,
      `<span class="stat-item"><strong>${toFa(META.totalFamilies)}</strong> خانواده</span>`,
      `<span class="stat-item">طولانی‌ترین سلسله: <strong>${toFa(META.maxGenerations)} نسل</strong></span>`,
    ].join("");
  }

  function renderTableHead() {
    const ths = [`<th class="col-row">خاندان</th>`];
    for (const c of COHORTS) {
      const cnt = META.cohortCounts[c] || 0;
      ths.push(
        `<th><div class="th-inner"><span class="cohort-badge ${getCohortClass(c)}">${toFa(c)}</span><span class="th-count">(${toFa(cnt)})</span></div></th>`
      );
    }
    el.tableHead.innerHTML = `<tr>${ths.join("")}</tr>`;
  }

  function getFilteredFamilies() {
    const q = state.normQuery;
    if (!q) return FAMILIES;
    return FAMILIES.filter((fam) => {
      if (normalizeFa(getFamilyLabel(fam)).includes(q)) return true;
      for (const c of COHORTS) {
        const names = fam.members[c];
        if (!names) continue;
        if (names.some((n) => normalizeFa(n).includes(q))) return true;
      }
      return false;
    });
  }

  function isNameMatch(name) {
    return state.normQuery.length > 0 && normalizeFa(name).includes(state.normQuery);
  }

  function isHouseMatch(fam) {
    return state.normQuery.length > 0 && normalizeFa(getFamilyLabel(fam)).includes(state.normQuery);
  }

  function renderContent() {
    const list = getFilteredFamilies();
    const hasResults = list.length > 0;

    el.emptyState.hidden = hasResults;
    el.tableView.hidden = !hasResults || state.view !== "table";
    el.cardsView.hidden = !hasResults || state.view !== "cards";

    el.viewTableBtn.classList.toggle("is-active", state.view === "table");
    el.viewTableBtn.setAttribute("aria-pressed", String(state.view === "table"));
    el.viewCardsBtn.classList.toggle("is-active", state.view === "cards");
    el.viewCardsBtn.setAttribute("aria-pressed", String(state.view === "cards"));

    // Keep table rendered for print even in card view
    renderTableRows(list);
    if (state.view === "cards" && hasResults) {
      renderCards(list);
    }
  }

  function renderTableRows(list) {
    const rowsHtml = list.map((fam) => {
      const hClass = isHouseMatch(fam) ? " is-house-match" : "";
      const cells = [`<td class="col-row${hClass}">${escapeHtml(getFamilyShortName(fam))}</td>`];
      for (const c of COHORTS) {
        const names = fam.members[c];
        if (!names || names.length === 0) {
          cells.push(`<td><span class="cell-empty">—</span></td>`);
        } else {
          const buttons = names
            .map((n) => {
              const mClass = isNameMatch(n) ? " is-match" : "";
              return `<button type="button" class="member-btn${mClass}" data-family-id="${fam.id}" data-cohort="${escapeHtml(c)}" data-name="${escapeHtml(n)}">${escapeHtml(n)}</button>`;
            })
            .join(`<span class="member-divider" aria-hidden="true"></span>`);
          cells.push(`<td><div class="member-stack">${buttons}</div></td>`);
        }
      }
      return `<tr data-row-family="${fam.id}">${cells.join("")}</tr>`;
    });
    el.tableBody.innerHTML = rowsHtml.join("");
  }

  function renderCards(list) {
    const totalPages = Math.max(1, Math.ceil(list.length / CARDS_PER_PAGE));
    if (state.cardsPage > totalPages) state.cardsPage = totalPages;
    if (state.cardsPage < 1) state.cardsPage = 1;

    const startIdx = (state.cardsPage - 1) * CARDS_PER_PAGE;
    const endIdx = Math.min(list.length, startIdx + CARDS_PER_PAGE);
    const pageSlice = list.slice(startIdx, endIdx);

    const cardsHtml = pageSlice.map((fam) => {
      const genCount = Object.keys(fam.members).length;
      const genRows = COHORTS.filter((c) => fam.members[c] && fam.members[c].length > 0)
        .map((c) => {
          const btns = fam.members[c]
            .map((n) => {
              const mClass = isNameMatch(n) ? " is-match" : "";
              return `<button type="button" class="member-btn${mClass}" data-family-id="${fam.id}" data-cohort="${escapeHtml(c)}" data-name="${escapeHtml(n)}">${escapeHtml(n)}</button>`;
            })
            .join("");
          return (
            `<div class="card-gen-row">` +
              `<span class="cohort-badge ${getCohortClass(c)}">${toFa(c)}</span>` +
              `<div class="card-gen-names">${btns}</div>` +
            `</div>`
          );
        })
        .join("");

      return (
        `<article class="family-card" data-card-family="${fam.id}">` +
          `<div class="family-card-head">` +
            `<span class="family-badge">${escapeHtml(getFamilyLabel(fam))}</span>` +
            `<span class="gen-badge">${toFa(genCount)} نسل</span>` +
          `</div>` +
          `<div class="card-members-list">${genRows}</div>` +
        `</article>`
      );
    });
    el.cardsGrid.innerHTML = cardsHtml.join("");

    if (totalPages <= 1) {
      el.cardsPagination.hidden = true;
      el.cardsPagination.innerHTML = "";
      return;
    }

    const pageBtns = [];
    for (let p = 1; p <= totalPages; p += 1) {
      pageBtns.push(
        `<button type="button" class="page-btn${p === state.cardsPage ? " is-active" : ""}" data-page="${p}"${p === state.cardsPage ? ' aria-current="page"' : ""}>${toFa(p)}</button>`
      );
    }

    el.cardsPagination.innerHTML =
      `<span class="pagination-info">نمایش ${toFa(startIdx + 1)} تا ${toFa(endIdx)} از ${toFa(list.length)} خانواده</span>` +
      `<div class="pagination-controls">` +
        `<button type="button" class="page-btn" data-page="${state.cardsPage - 1}"${state.cardsPage <= 1 ? " disabled" : ""}>قبلی</button>` +
        pageBtns.join("") +
        `<button type="button" class="page-btn" data-page="${state.cardsPage + 1}"${state.cardsPage >= totalPages ? " disabled" : ""}>بعدی</button>` +
      `</div>`;
    el.cardsPagination.hidden = false;
  }

  function updateSuggestions() {
    const q = state.normQuery;
    if (!q) {
      state.currentSuggestions = [];
      state.activeSuggestionIdx = -1;
      el.suggestions.hidden = true;
      el.searchInput.setAttribute("aria-expanded", "false");
      return;
    }

    const houseHits = [];
    for (const fam of FAMILIES) {
      const label = getFamilyLabel(fam);
      const normLabel = normalizeFa(label);
      const normShort = normalizeFa(getFamilyShortName(fam));
      if (normShort.startsWith(q) || normLabel.includes(q)) {
        const newest = getNewestMember(fam);
        if (newest) {
          houseHits.push({
            type: "house",
            name: newest.name,
            cohort: newest.cohort,
            familyId: fam.id,
            houseLabel: label,
            genCount: Object.keys(fam.members).length,
          });
        }
      }
    }

    const prefixHits = [];
    const subHits = [];
    for (const s of STUDENT_INDEX) {
      if (s.norm.startsWith(q)) {
        prefixHits.push(s);
      } else if (s.norm.includes(q)) {
        subHits.push(s);
      }
    }
    const hits = houseHits.slice(0, 3).concat(prefixHits, subHits).slice(0, 10);
    state.currentSuggestions = hits;
    state.activeSuggestionIdx = hits.length > 0 ? 0 : -1;

    if (hits.length === 0) {
      el.suggestions.innerHTML = `<div class="suggestion-empty">نامی با «${escapeHtml(state.query.trim())}» پیدا نشد</div>`;
    } else {
      el.suggestions.innerHTML = hits
        .map((s, idx) => {
          if (s.type === "house") {
            return (
              `<button type="button" role="option" class="suggestion-item${idx === 0 ? " is-active" : ""}" aria-selected="${idx === 0}" data-idx="${idx}">` +
                `<span><strong>${escapeHtml(s.houseLabel)}</strong></span>` +
                `<span class="suggestion-meta">` +
                  `<span class="gen-badge">${toFa(s.genCount)} نسل</span>` +
                `</span>` +
              `</button>`
            );
          }
          const fam = FAMILY_MAP.get(s.familyId);
          return (
            `<button type="button" role="option" class="suggestion-item${idx === 0 ? " is-active" : ""}" aria-selected="${idx === 0}" data-idx="${idx}">` +
              `<span>${escapeHtml(s.name)}</span>` +
              `<span class="suggestion-meta">` +
                `<span class="cohort-badge ${getCohortClass(s.cohort)}">${toFa(s.cohort)}</span>` +
                `<span>${escapeHtml(getFamilyLabel(fam))}</span>` +
              `</span>` +
            `</button>`
          );
        })
        .join("");
    }
    el.suggestions.hidden = false;
    el.searchInput.setAttribute("aria-expanded", "true");
  }

  function hideSuggestions() {
    el.suggestions.hidden = true;
    el.searchInput.setAttribute("aria-expanded", "false");
  }

  function highlightFamilyRow(familyId) {
    const selector =
      state.view === "table"
        ? `[data-row-family="${familyId}"]`
        : `[data-card-family="${familyId}"]`;
    const node = document.querySelector(selector);
    if (!node) return;
    node.scrollIntoView({ behavior: "smooth", block: "center" });
    node.classList.remove("is-highlighted");
    void node.offsetWidth;
    node.classList.add("is-highlighted");
  }

  const CANONICAL_SITE_URL = "https://cssasbu.github.io/MathLineage/";

  function buildShareUrl(familyId, cohort, name) {
    const fam = FAMILY_MAP.get(Number(familyId));
    const names = (fam && fam.members[cohort]) || [];
    const idx = names.indexOf(name);
    const params = new URLSearchParams();
    params.set("f", String(familyId));
    params.set("c", String(cohort));
    if (idx > 0) {
      params.set("i", String(idx));
    }
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    const base = isHttp ? window.location.origin + window.location.pathname : CANONICAL_SITE_URL;
    return `${base}?${params.toString()}`;
  }

  function syncUrlToModal(familyId, cohort, name) {
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    if (!isHttp || !window.history || !window.history.replaceState) return;
    try {
      const nextUrl = buildShareUrl(familyId, cohort, name);
      window.history.replaceState(null, "", nextUrl);
    } catch {}
  }

  function clearModalUrl() {
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    if (!isHttp || !window.history || !window.history.replaceState) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("f");
      url.searchParams.delete("c");
      url.searchParams.delete("i");
      const qs = url.searchParams.toString();
      window.history.replaceState(null, "", url.pathname + (qs ? "?" + qs : "") + url.hash);
    } catch {}
  }

  function openLineageModal(familyId, cohort, name, triggerEl) {
    const fam = FAMILY_MAP.get(Number(familyId));
    if (!fam) return;

    if (triggerEl && el.modal.hidden) {
      state.lastFocused = triggerEl;
    }

    state.modalFamilyId = fam.id;
    state.modalCohort = cohort;
    state.modalName = name;

    const activeAsc = Object.keys(fam.members).sort((a, b) => cohortYearNum(a) - cohortYearNum(b));
    const genCount = activeAsc.length;
    const totalInFam = activeAsc.reduce((sum, c) => sum + fam.members[c].length, 0);

    el.modalFamilyBadge.textContent = getFamilyLabel(fam);
    el.modalGenBadge.textContent = `${toFa(genCount)} نسل · ${toFa(totalInFam)} نفر`;
    el.modalTitle.textContent = name;
    el.modalSubtitle.textContent = `ورودی ${toFa(cohort)} · خط نسلی از قدیمی‌ترین تا جدیدترین نسل`;

    const bioEntry = fam.name ? HOUSE_BIOS[fam.name] : null;
    if (bioEntry && el.modalBioBar) {
      el.modalBioName.textContent = bioEntry[0];
      el.modalBioDesc.textContent = bioEntry[1];
      el.modalBioLink.href =
        "https://fa.wikipedia.org/w/index.php?search=" + encodeURIComponent(bioEntry[0]) + "&go=Go";
      el.modalBioBar.hidden = false;
    } else if (el.modalBioBar) {
      el.modalBioBar.hidden = true;
    }

    const timelineHtml = activeAsc
      .map((c) => {
        const isSelectedCohort = c === cohort;
        const names = fam.members[c];
        const color = getCohortColor(c);

        const memberBtns = names
          .map((mName) => {
            const isExact = isSelectedCohort && mName === name;
            const roleInfo = computeRole(c, cohort, fam, isExact, mName, name);
            const chipClass = isExact
              ? "role-chip"
              : roleInfo.isAdoptive
                ? "role-chip is-adoptive"
                : `role-chip ${getCohortClass(c)}`;
            return (
              `<button type="button" class="timeline-member${isExact ? " is-current" : ""}" data-switch-cohort="${escapeHtml(c)}" data-switch-name="${escapeHtml(mName)}">` +
                `<span>${escapeHtml(mName)}</span>` +
                `<span class="${chipClass}">${escapeHtml(roleInfo.label)}</span>` +
              `</button>`
            );
          })
          .join("");

        return (
          `<li class="timeline-item${isSelectedCohort ? " is-selected" : ""}">` +
            `<span class="timeline-node" style="background:${color.dot}" aria-hidden="true"></span>` +
            `<div class="timeline-card">` +
              `<div class="timeline-row-top">` +
                `<span class="cohort-badge ${getCohortClass(c)}">ورودی ${toFa(c)}</span>` +
                (names.length > 1 ? `<span class="gen-badge">${toFa(names.length)} هم‌ورودی</span>` : "") +
              `</div>` +
              `<div class="timeline-names">${memberBtns}</div>` +
            `</div>` +
          `</li>`
        );
      })
      .join("");

    el.modalTimeline.innerHTML = timelineHtml;
    el.modal.hidden = false;
    document.body.style.overflow = "hidden";
    el.modalCloseBtn.focus();
    syncUrlToModal(fam.id, cohort, name);
  }

  function closeLineageModal() {
    if (el.modal.hidden) return;
    el.modal.hidden = true;
    document.body.style.overflow = "";
    clearModalUrl();
    if (state.lastFocused && typeof state.lastFocused.focus === "function") {
      if (state.lastFocused === el.searchInput) {
        state.suppressSuggestionsOnFocus = true;
      }
      state.lastFocused.focus();
      state.lastFocused = null;
    }
  }

  function copyLineageText() {
    const fam = FAMILY_MAP.get(state.modalFamilyId);
    if (!fam) return;
    const activeAsc = Object.keys(fam.members).sort((a, b) => cohortYearNum(a) - cohortYearNum(b));
    const lines = [
      `شجره‌نامه دانشکده علوم ریاضی (دانشگاه شهید بهشتی)`,
      `${getFamilyLabel(fam)} · ${toFa(activeAsc.length)} نسل`,
      `────────────────────`,
    ];
    for (const c of activeAsc) {
      const names = fam.members[c];
      const parts = names.map((m) => {
        const isExact = c === state.modalCohort && m === state.modalName;
        const roleInfo = computeRole(c, state.modalCohort, fam, isExact, m, state.modalName);
        return isExact ? `«${m}» (${roleInfo.label})` : `${m} (${roleInfo.label})`;
      });
      lines.push(`ورودی ${toFa(c)}: ${parts.join("، ")}`);
    }
    const text = lines.join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast("متن شجره‌نامه کپی شد."),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function copyLineageLink() {
    if (!state.modalFamilyId) return;
    const url = buildShareUrl(state.modalFamilyId, state.modalCohort, state.modalName);
    const okMsg = "لینک مستقیم شجره‌نامه کپی شد.";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        () => showToast(okMsg),
        () => fallbackCopy(url, okMsg)
      );
    } else {
      fallbackCopy(url, okMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg || "متن شجره‌نامه کپی شد.");
    } catch {
      showToast("کپی خودکار انجام نشد.");
    }
    ta.remove();
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let t = text;
    while (t.length > 2 && ctx.measureText(t + "…").width > maxWidth) {
      t = t.slice(0, -1);
    }
    return t + "…";
  }

  async function exportLineageCard() {
    const fam = FAMILY_MAP.get(state.modalFamilyId);
    if (!fam) return;

    const btn = el.downloadCardBtn;
    const originalHtml = btn.innerHTML;
    btn.disabled = true;

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const W = 1080;
      const H = 1350;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      ctx.direction = "rtl";
      ctx.textBaseline = "middle";

      const fontFam = '"IBM Plex Sans Arabic", "Vazirmatn", Tahoma, Arial, sans-serif';

      ctx.fillStyle = "#EAF2F8";
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "#C6D7E6";
      const gridStep = 36;
      for (let gx = 18; gx < W; gx += gridStep) {
        for (let gy = 18; gy < H; gy += gridStep) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      function drawSnowflake(cx, cy, r, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        for (let a = 0; a < 3; a += 1) {
          const ang = (a * Math.PI) / 3;
          const dx = Math.cos(ang) * r;
          const dy = Math.sin(ang) * r;
          ctx.beginPath();
          ctx.moveTo(cx - dx, cy - dy);
          ctx.lineTo(cx + dx, cy + dy);
          ctx.stroke();
        }
        ctx.restore();
      }
      drawSnowflake(40, 42, 13, "rgba(28, 102, 72, 0.22)");
      drawSnowflake(W - 40, 48, 11, "rgba(200, 50, 43, 0.2)");
      drawSnowflake(42, H - 46, 12, "rgba(200, 50, 43, 0.2)");
      drawSnowflake(W - 40, H - 42, 14, "rgba(28, 102, 72, 0.22)");

      const cardX = 64;
      const cardY = 64;
      const cardW = W - 128;
      const cardH = H - 128;

      drawRoundRect(ctx, cardX + 10, cardY + 10, cardW, cardH, 16);
      ctx.fillStyle = "#AEC4D4";
      ctx.fill();

      drawRoundRect(ctx, cardX, cardY, cardW, cardH, 16);
      ctx.fillStyle = "#FBFDFF";
      ctx.fill();

      ctx.save();
      drawRoundRect(ctx, cardX, cardY, cardW, cardH, 16);
      ctx.clip();
      const ribbonY = cardY;
      const ribbonH = 16;
      const patternColors = [
        { c: "#C8322B", w: 34 },
        { c: "#1C6648", w: 34 },
        { c: "#F5B727", w: 16 },
      ];
      let rx = cardX - 40;
      let pi = 0;
      while (rx < cardX + cardW + 40) {
        const seg = patternColors[pi % patternColors.length];
        ctx.fillStyle = seg.c;
        ctx.beginPath();
        ctx.moveTo(rx, ribbonY + ribbonH);
        ctx.lineTo(rx + seg.w, ribbonY + ribbonH);
        ctx.lineTo(rx + seg.w + ribbonH, ribbonY);
        ctx.lineTo(rx + ribbonH, ribbonY);
        ctx.closePath();
        ctx.fill();
        rx += seg.w;
        pi += 1;
      }
      ctx.restore();

      drawRoundRect(ctx, cardX, cardY, cardW, cardH, 16);
      ctx.strokeStyle = "#152B22";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      const sLeft = cardX + 18;
      const sRight = cardX + cardW - 18;
      const sBase = cardY + 2;
      ctx.moveTo(sLeft, sBase);
      ctx.quadraticCurveTo(sLeft + 34, sBase - 22, sLeft + 76, sBase - 12);
      ctx.quadraticCurveTo(sLeft + 132, sBase - 34, sLeft + 196, sBase - 14);
      ctx.quadraticCurveTo(sLeft + 258, sBase - 28, sLeft + 318, sBase - 12);
      ctx.quadraticCurveTo(sLeft + 382, sBase - 36, sLeft + 448, sBase - 14);
      ctx.quadraticCurveTo(sLeft + 512, sBase - 26, sLeft + 572, sBase - 11);
      ctx.quadraticCurveTo(sLeft + 638, sBase - 34, sLeft + 706, sBase - 13);
      ctx.quadraticCurveTo(sLeft + 772, sBase - 28, sLeft + 838, sBase - 12);
      ctx.quadraticCurveTo(sRight - 36, sBase - 24, sRight, sBase);
      ctx.closePath();
      const snowGrad = ctx.createLinearGradient(0, sBase - 34, 0, sBase);
      snowGrad.addColorStop(0, "#FFFFFF");
      snowGrad.addColorStop(0.7, "#F4F9FD");
      snowGrad.addColorStop(1, "#D8E9F6");
      ctx.fillStyle = snowGrad;
      ctx.fill();
      ctx.strokeStyle = "#88ADC8";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = "rgba(139, 181, 212, 0.5)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      const fx = cardX + 2;
      const fy = cardY + cardH - 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy); ctx.lineTo(fx + 56, fy - 24);
      ctx.moveTo(fx, fy); ctx.lineTo(fx + 38, fy - 46);
      ctx.moveTo(fx, fy); ctx.lineTo(fx + 22, fy - 64);
      ctx.moveTo(fx + 28, fy - 12); ctx.lineTo(fx + 40, fy - 22);
      ctx.moveTo(fx + 20, fy - 24); ctx.lineTo(fx + 36, fy - 26);
      const frx = cardX + cardW - 2;
      ctx.moveTo(frx, fy); ctx.lineTo(frx - 56, fy - 24);
      ctx.moveTo(frx, fy); ctx.lineTo(frx - 38, fy - 46);
      ctx.moveTo(frx, fy); ctx.lineTo(frx - 22, fy - 64);
      ctx.moveTo(frx - 28, fy - 12); ctx.lineTo(frx - 40, fy - 22);
      ctx.moveTo(frx - 20, fy - 24); ctx.lineTo(frx - 36, fy - 26);
      ctx.stroke();
      ctx.restore();

      const activeAsc = Object.keys(fam.members).sort((a, b) => cohortYearNum(a) - cohortYearNum(b));
      const genCount = activeAsc.length;
      const headerRight = cardX + cardW - 60;

      ctx.font = `700 24px ${fontFam}`;
      const famText = `${getFamilyLabel(fam)}  ·  ${toFa(genCount)} نسل`;
      const famPillW = ctx.measureText(famText).width + 40;
      drawRoundRect(ctx, headerRight - famPillW, cardY + 62, famPillW, 48, 8);
      ctx.fillStyle = "#E2EAFC";
      ctx.fill();
      ctx.strokeStyle = "#ABC4FF";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#26428B";
      ctx.textAlign = "center";
      ctx.fillText(famText, headerRight - famPillW / 2, cardY + 86);

      ctx.textAlign = "right";
      ctx.fillStyle = "#152B22";
      ctx.font = `700 44px ${fontFam}`;
      ctx.fillText(fitText(ctx, state.modalName, cardW - 120), headerRight, cardY + 162);

      ctx.fillStyle = "#365246";
      ctx.font = `500 26px ${fontFam}`;
      ctx.fillText(`ورودی ${toFa(state.modalCohort)}  ·  خط نسلی دانشکده علوم ریاضی`, headerRight, cardY + 218);

      ctx.strokeStyle = "#AEC4D4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cardX + 60, cardY + 264);
      ctx.lineTo(headerRight, cardY + 264);
      ctx.stroke();

      const tlTop = cardY + 300;
      const tlBottom = cardY + cardH - 130;
      const availH = tlBottom - tlTop;

      const weights = activeAsc.map((c) => 1 + (fam.members[c].length - 1) * 0.56);
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      const gap = Math.max(12, Math.min(26, Math.floor((availH * 0.14) / Math.max(1, activeAsc.length - 1))));
      const totalGap = gap * Math.max(0, activeAsc.length - 1);
      const unitH = Math.min(118, (availH - totalGap) / totalWeight);

      const boxHeights = weights.map((w) => Math.max(76, Math.floor(unitH * w)));
      const totalContentH = boxHeights.reduce((a, b) => a + b, 0) + totalGap;
      let cursorY = tlTop + Math.max(0, (availH - totalContentH) / 2);

      const railX = headerRight - 16;
      const boxRight = railX - 38;
      const boxLeft = cardX + 60;
      const boxW = boxRight - boxLeft;

      if (activeAsc.length > 1) {
        const firstNodeY = cursorY + boxHeights[0] / 2;
        const lastNodeY = cursorY + totalContentH - boxHeights[boxHeights.length - 1] / 2;
        ctx.strokeStyle = "#AEC4D4";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(railX, firstNodeY);
        ctx.lineTo(railX, lastNodeY);
        ctx.stroke();
      }

      activeAsc.forEach((c, idx) => {
        const bh = boxHeights[idx];
        const by = cursorY;
        const centerY = by + bh / 2;
        const names = fam.members[c];
        const isSelCohort = c === state.modalCohort;
        const col = getCohortColor(c);

        drawRoundRect(ctx, boxLeft, by, boxW, bh, 10);
        ctx.fillStyle = isSelCohort ? "#FDF6E9" : "#FFFFFF";
        ctx.fill();
        ctx.strokeStyle = isSelCohort ? "#152B22" : "#AEC4D4";
        ctx.lineWidth = isSelCohort ? 2.5 : 1.5;
        ctx.stroke();

        const nodeSize = isSelCohort ? 22 : 18;
        drawRoundRect(ctx, railX - nodeSize / 2, centerY - nodeSize / 2, nodeSize, nodeSize, 5);
        ctx.fillStyle = col.dot;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#152B22";
        ctx.stroke();

        const pillW = 128;
        const pillH = 40;
        const pillX = boxRight - 22 - pillW;
        const pillY = centerY - pillH / 2;
        drawRoundRect(ctx, pillX, pillY, pillW, pillH, 8);
        ctx.fillStyle = col.bg;
        ctx.fill();
        ctx.strokeStyle = col.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = col.fg;
        ctx.font = `700 22px ${fontFam}`;
        ctx.textAlign = "center";
        ctx.fillText(`ورودی ${toFa(c)}`, pillX + pillW / 2, centerY);

        const nameRight = pillX - 24;
        const innerPadX = 24;
        const rowStep = bh / names.length;

        names.forEach((mName, mIdx) => {
          const isExact = isSelCohort && mName === state.modalName;
          const roleInfo = computeRole(c, state.modalCohort, fam, isExact, mName, state.modalName);
          const role = roleInfo.label;
          const my = by + rowStep * mIdx + rowStep / 2;

          if (mIdx > 0) {
            ctx.strokeStyle = "#D3E1EC";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(boxLeft + innerPadX, by + rowStep * mIdx);
            ctx.lineTo(pillX - 20, by + rowStep * mIdx);
            ctx.stroke();
          }

          ctx.font = `700 19px ${fontFam}`;
          const roleW = Math.max(76, ctx.measureText(role).width + 30);
          const roleH = 34;
          const roleX = boxLeft + innerPadX;
          drawRoundRect(ctx, roleX, my - roleH / 2, roleW, roleH, 8);
          let roleFill = col.bg;
          let roleStroke = col.border;
          let roleText = col.fg;
          if (isExact) {
            roleFill = "#F5B727"; roleStroke = "#152B22"; roleText = "#152B22";
          } else if (roleInfo.isAdoptive) {
            roleFill = "#FEF3D6"; roleStroke = "#E5BE5C"; roleText = "#7C4F00";
          }
          ctx.fillStyle = roleFill;
          ctx.strokeStyle = roleStroke;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = roleText;
          ctx.textAlign = "center";
          ctx.fillText(role, roleX + roleW / 2, my);

          const maxNameW = Math.max(120, nameRight - (roleX + roleW + 18));
          ctx.font = isExact ? `700 28px ${fontFam}` : `600 26px ${fontFam}`;
          ctx.fillStyle = "#152B22";
          ctx.textAlign = "right";
          ctx.fillText(fitText(ctx, mName, maxNameW), nameRight, my);
        });

        cursorY += bh + gap;
      });

      const footerY = cardY + cardH - 68;
      ctx.strokeStyle = "#AEC4D4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cardX + 60, footerY - 34);
      ctx.lineTo(headerRight, footerY - 34);
      ctx.stroke();

      ctx.fillStyle = "#365246";
      ctx.font = `600 22px ${fontFam}`;
      ctx.textAlign = "center";
      ctx.fillText("❄ شجره‌نامه دانشکده علوم ریاضی  ·  دانشگاه شهید بهشتی ❄", W / 2, footerY + 2);

      const safeName = state.modalName.replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "card";
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `shajareh-${safeName}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();

      showToast("کارت تصویری ذخیره شد.");
    } catch (err) {
      console.error("Card export failed:", err);
      showToast("ساخت تصویر با خطا مواجه شد.");
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }

  function bindEvents() {
    el.searchInput.addEventListener("input", () => {
      state.query = el.searchInput.value;
      state.normQuery = normalizeFa(state.query);
      state.cardsPage = 1;
      const hasVal = state.query.length > 0;
      el.searchClear.hidden = !hasVal;
      el.searchWrapper.classList.toggle("has-value", hasVal);
      updateSuggestions();
      renderContent();
    });

    el.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        hideSuggestions();
        el.searchInput.blur();
        return;
      }
      if (el.suggestions.hidden || state.currentSuggestions.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        state.activeSuggestionIdx = (state.activeSuggestionIdx + 1) % state.currentSuggestions.length;
        syncActiveSuggestion();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        state.activeSuggestionIdx =
          (state.activeSuggestionIdx - 1 + state.currentSuggestions.length) % state.currentSuggestions.length;
        syncActiveSuggestion();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const picked = state.currentSuggestions[Math.max(0, state.activeSuggestionIdx)];
        if (picked) {
          selectSuggestion(picked);
        }
      }
    });

    el.searchInput.addEventListener("focus", () => {
      if (state.suppressSuggestionsOnFocus) {
        state.suppressSuggestionsOnFocus = false;
        return;
      }
      if (state.normQuery && state.currentSuggestions.length > 0) {
        el.suggestions.hidden = false;
        el.searchInput.setAttribute("aria-expanded", "true");
      }
    });

    el.suggestions.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-idx]");
      if (!btn) return;
      const picked = state.currentSuggestions[Number(btn.dataset.idx)];
      if (picked) selectSuggestion(picked);
    });

    el.searchClear.addEventListener("click", () => {
      state.query = "";
      state.normQuery = "";
      state.cardsPage = 1;
      el.searchInput.value = "";
      el.searchClear.hidden = true;
      el.searchWrapper.classList.remove("has-value");
      hideSuggestions();
      renderContent();
      el.searchInput.focus();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.modal.hidden) {
        closeLineageModal();
        return;
      }
      if (
        e.key === "/" &&
        el.modal.hidden &&
        document.activeElement !== el.searchInput &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
      ) {
        e.preventDefault();
        el.searchInput.focus();
      }
    });

    document.addEventListener("click", (e) => {
      if (!el.searchWrapper.contains(e.target)) {
        hideSuggestions();
      }
    });

    el.viewTableBtn.addEventListener("click", () => {
      state.view = "table";
      renderContent();
    });
    el.viewCardsBtn.addEventListener("click", () => {
      state.view = "cards";
      renderContent();
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      state.query = "";
      state.normQuery = "";
      state.cardsPage = 1;
      el.searchInput.value = "";
      el.searchClear.hidden = true;
      el.searchWrapper.classList.remove("has-value");
      hideSuggestions();
      renderContent();
      el.searchInput.focus();
    });

    function handleMemberClick(e) {
      const btn = e.target.closest("[data-family-id]");
      if (!btn) return;
      openLineageModal(btn.dataset.familyId, btn.dataset.cohort, btn.dataset.name, btn);
    }
    el.tableBody.addEventListener("click", handleMemberClick);
    el.cardsGrid.addEventListener("click", handleMemberClick);

    el.cardsPagination.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      const nextPage = Number(btn.dataset.page);
      if (!Number.isFinite(nextPage) || nextPage === state.cardsPage) return;
      state.cardsPage = nextPage;
      renderCards(getFilteredFamilies());
      const controlsBar = document.getElementById("controls-bar");
      const offset = (controlsBar ? controlsBar.offsetHeight : 0) + 12;
      const top = el.cardsView.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });

    el.modalTimeline.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-switch-name]");
      if (!btn) return;
      openLineageModal(state.modalFamilyId, btn.dataset.switchCohort, btn.dataset.switchName);
    });

    el.modalCloseBtn.addEventListener("click", closeLineageModal);
    el.modal.addEventListener("click", (e) => {
      if (e.target === el.modal) closeLineageModal();
    });
    el.downloadCardBtn.addEventListener("click", exportLineageCard);
    el.copyTextBtn.addEventListener("click", copyLineageText);
    if (el.copyLinkBtn) {
      el.copyLinkBtn.addEventListener("click", copyLineageLink);
    }
  }

  function syncActiveSuggestion() {
    const items = el.suggestions.querySelectorAll(".suggestion-item");
    items.forEach((item, idx) => {
      const active = idx === state.activeSuggestionIdx;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      if (active) item.scrollIntoView({ block: "nearest" });
    });
  }

  function selectSuggestion(student) {
    hideSuggestions();
    if (state.view === "cards") {
      const filtered = getFilteredFamilies();
      const idx = filtered.findIndex((fam) => fam.id === student.familyId);
      if (idx !== -1) {
        state.cardsPage = Math.floor(idx / CARDS_PER_PAGE) + 1;
        renderContent();
      }
    }
    highlightFamilyRow(student.familyId);
    openLineageModal(student.familyId, student.cohort, student.name, el.searchInput);
  }

  function initSnowfall() {
    const canvas = el.snowCanvas;
    const toggleBtn = el.snowToggleBtn;
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    let enabled = true;
    let rafId = null;
    let width = 0;
    let height = 0;
    let lastGenWidth = 0;
    let flakes = [];
    let burstParticles = [];
    let rockets = [];
    let hnySparks = [];
    let showTimers = [];
    let flurryBoost = 0;
    let lastTime = 0;

    function resize() {
      width = window.innerWidth || document.documentElement.clientWidth || 1024;
      height = window.innerHeight || document.documentElement.clientHeight || 768;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createFlakes() {
      const count = width < 640 ? 44 : 72;
      lastGenWidth = width;
      flakes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.8 + Math.random() * 2.9,
        speed: 0.24 + Math.random() * 0.42,
        swayAmp: 0.22 + Math.random() * 0.38,
        phase: Math.random() * Math.PI * 2,
        isStar: i % 7 === 0,
        alpha: 0.62 + Math.random() * 0.36,
      }));
    }

    function drawStarFlake(x, y, r, alpha) {
      ctx.save();
      ctx.strokeStyle = `rgba(115, 165, 204, ${alpha})`;
      ctx.lineWidth = 1.3;
      ctx.lineCap = "round";
      for (let a = 0; a < 3; a += 1) {
        const ang = (a * Math.PI) / 3;
        const dx = Math.cos(ang) * r;
        const dy = Math.sin(ang) * r;
        ctx.beginPath();
        ctx.moveTo(x - dx, y - dy);
        ctx.lineTo(x + dx, y + dy);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawBurstStar(x, y, outerR, rot, color, alpha) {
      const innerR = outerR * 0.44;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = "#152b22";
      ctx.stroke();
      ctx.restore();
    }

    function drawCandyCane(x, y, size, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      const s = size / 14;
      ctx.scale(s, s);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-2, 12);
      ctx.lineTo(-2, -4);
      ctx.arc(3, -4, 5, Math.PI, 0, false);
      ctx.lineWidth = 6.2;
      ctx.strokeStyle = "#152b22";
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.lineWidth = 2.1;
      ctx.strokeStyle = "#c8322b";
      ctx.beginPath();
      ctx.moveTo(-4, 7.5); ctx.lineTo(0, 5.2);
      ctx.moveTo(-4, 1.5); ctx.lineTo(0, -0.8);
      ctx.moveTo(-1, -7.8); ctx.lineTo(2.4, -5.2);
      ctx.moveTo(5.2, -7.2); ctx.lineTo(7.4, -4.2);
      ctx.stroke();
      ctx.restore();
    }

    function drawWrappedCandy(x, y, size, rot, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      const w = size * 1.15;
      const h = size * 0.72;
      ctx.fillStyle = color;
      ctx.strokeStyle = "#152b22";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 0);
      ctx.lineTo(-w * 0.95, -h * 0.55);
      ctx.lineTo(-w * 0.95, h * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.95, -h * 0.55);
      ctx.lineTo(w * 0.95, h * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.52, h * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-w * 0.2, -h * 0.35);
      ctx.lineTo(w * 0.12, h * 0.35);
      ctx.stroke();
      ctx.restore();
    }

    function drawConfetti(x, y, size, rot, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(-size * 0.7, -size * 0.35, size * 1.4, size * 0.7);
      ctx.restore();
    }

    function drawFireworkSpark(x, y, vx, vy, size, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.2, size * 0.85);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - vx * 2.4, y - vy * 2.4);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, size * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();
    }

    function buildHnyPoints(cx, cy) {
      const totalW = Math.min(width * 0.72, 460);
      const letterH = Math.min(height * 0.19, 125);
      const letterW = totalW * 0.19;
      const gap = (totalW - letterW * 4) / 3;
      const startX = cx - totalW / 2;
      const topY = cy - letterH / 2;

      const digit2 = [
        [[0.05, 0.20], [0.24, 0.04]],
        [[0.24, 0.04], [0.76, 0.04]],
        [[0.76, 0.04], [0.95, 0.22]],
        [[0.95, 0.22], [0.88, 0.44]],
        [[0.88, 0.44], [0.05, 0.96]],
        [[0.05, 0.96], [0.96, 0.96]],
      ];
      const digit0 = [
        [[0.24, 0.04], [0.76, 0.04]],
        [[0.76, 0.04], [0.95, 0.24]],
        [[0.95, 0.24], [0.95, 0.76]],
        [[0.95, 0.76], [0.76, 0.96]],
        [[0.76, 0.96], [0.24, 0.96]],
        [[0.24, 0.96], [0.05, 0.76]],
        [[0.05, 0.76], [0.05, 0.24]],
        [[0.05, 0.24], [0.24, 0.04]],
      ];
      const digit7 = [
        [[0.05, 0.05], [0.95, 0.05]],
        [[0.95, 0.05], [0.34, 0.96]],
      ];

      const glyphs = [
        { x: startX, segs: digit2 },
        { x: startX + (letterW + gap), segs: digit0 },
        { x: startX + (letterW + gap) * 2, segs: digit2 },
        { x: startX + (letterW + gap) * 3, segs: digit7 },
      ];

      const palette = ["#f5b727", "#f5b727", "#ff6b63", "#ffffff", "#ffd966"];
      const pts = [];
      let ci = 0;
      for (const g of glyphs) {
        for (const [p0, p1] of g.segs) {
          const x0 = g.x + p0[0] * letterW;
          const y0 = topY + p0[1] * letterH;
          const x1 = g.x + p1[0] * letterW;
          const y1 = topY + p1[1] * letterH;
          const dist = Math.hypot(x1 - x0, y1 - y0);
          const steps = Math.max(2, Math.round(dist / 12));
          for (let s = 0; s < steps; s += 1) {
            const t = s / steps;
            pts.push({
              tx: x0 + (x1 - x0) * t,
              ty: y0 + (y1 - y0) * t,
              color: palette[ci % palette.length],
            });
            ci += 1;
          }
        }
        const lastP = g.segs[g.segs.length - 1][1];
        pts.push({
          tx: g.x + lastP[0] * letterW,
          ty: topY + lastP[1] * letterH,
          color: palette[ci % palette.length],
        });
        ci += 1;
      }
      return pts;
    }

    function spawnHnyExplosion(cx, cy) {
      const pts = buildHnyPoints(cx, cy);
      for (const p of pts) {
        hnySparks.push({
          x: cx,
          y: cy,
          tx: p.tx,
          ty: p.ty,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: 3.1 + Math.random() * 1.4,
          color: p.color,
          phase: Math.random() * Math.PI * 2,
          life: 0,
          holdEnd: 112 + Math.floor(Math.random() * 20),
          maxLife: 168 + Math.floor(Math.random() * 34),
        });
      }
      for (let i = 0; i < 24; i += 1) {
        const ang = (Math.PI * 2 * i) / 24;
        const spd = 4.2 + Math.random() * 2.5;
        burstParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 2.6 + Math.random() * 1.6,
          rot: 0,
          vrot: 0,
          color: i % 2 === 0 ? "#f5b727" : "#ffffff",
          life: 0,
          maxLife: 48 + Math.floor(Math.random() * 22),
          shape: "spark",
        });
      }
    }

    function spawnMixedBurst(originX, originY, count, speedScale) {
      const starColors = ["#f5b727", "#f5b727", "#c8322b", "#1c6648", "#ffffff"];
      const candyColors = ["#c8322b", "#f5b727", "#1c6648", "#e0463f"];
      const confettiColors = ["#c8322b", "#1c6648", "#f5b727", "#2478b5", "#ffffff"];
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
        const spd = (2.4 + Math.random() * 5.2) * (speedScale || 1);
        const mod = i % 6;
        let shape = "star";
        let color = starColors[i % starColors.length];
        let size = 6 + Math.random() * 4;
        if (mod === 0) {
          shape = "candyCane";
          size = 11 + Math.random() * 4.5;
        } else if (mod === 1) {
          shape = "candy";
          color = candyColors[i % candyColors.length];
          size = 9 + Math.random() * 4;
        } else if (mod === 3) {
          shape = "confetti";
          color = confettiColors[i % confettiColors.length];
          size = 5 + Math.random() * 3.5;
        } else if (mod === 4) {
          shape = "spark";
          color = starColors[i % starColors.length];
          size = 2.8 + Math.random() * 1.8;
        }
        if (burstParticles.length >= 280) {
          burstParticles.shift();
        }
        burstParticles.push({
          x: originX,
          y: originY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.8,
          size,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.18,
          color,
          life: 0,
          maxLife: shape === "spark" ? 54 + Math.floor(Math.random() * 26) : 95 + Math.floor(Math.random() * 45),
          shape,
        });
      }
    }

    function launchRocket(startX, targetX, targetY, isHny) {
      rockets.push({
        x: startX,
        y: height + 14,
        vx: (targetX - startX) * 0.032,
        vy: isHny ? -Math.max(10.5, (height - targetY) / 31) : -Math.max(9.2, (height - targetY) / 34),
        targetX,
        targetY,
        isHny,
        color: isHny ? "#f5b727" : ["#ff6b63", "#f5b727", "#38bdf8", "#5eead4"][Math.floor(Math.random() * 4)],
      });
    }

    function isAnyShowActive() {
      return rockets.length > 0 || hnySparks.length > 0 || burstParticles.length > 0;
    }

    function startLoop() {
      if ((enabled || isAnyShowActive()) && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    }

    function tick(now) {
      rafId = null;
      const showActive = isAnyShowActive();
      if (!enabled && !showActive) {
        lastTime = 0;
        canvas.classList.remove("is-celebrating");
        ctx.clearRect(0, 0, width, height);
        return;
      }
      const dt = lastTime && typeof now === "number" ? Math.min(Math.max((now - lastTime) / 16.67, 0.25), 2.5) : 1;
      lastTime = typeof now === "number" ? now : 0;
      ctx.clearRect(0, 0, width, height);

      if (flurryBoost > 0.02) {
        flurryBoost *= Math.pow(0.985, dt);
      } else {
        flurryBoost = 0;
      }

      if (enabled) {
        for (const f of flakes) {
          f.y += f.speed * (1 + flurryBoost) * dt;
          f.phase += 0.01 * (1 + flurryBoost * 0.3) * dt;
          f.x += Math.sin(f.phase) * f.swayAmp * (1 + flurryBoost * 0.4) * dt;
          if (f.y > height + 12) {
            f.y = -12;
            f.x = Math.random() * width;
          }
          if (f.x > width + 12) f.x = -12;
          if (f.x < -12) f.x = width + 12;

          if (f.isStar) {
            drawStarFlake(f.x, f.y, f.r + 2.5, f.alpha);
          } else {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, f.alpha + 0.12)})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(96, 148, 188, ${f.alpha * 0.88})`;
            ctx.lineWidth = 0.95;
            ctx.stroke();
          }
        }
      }

      if (rockets.length > 0) {
        const nextRockets = [];
        for (const r of rockets) {
          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.992;
          ctx.save();
          const grad = ctx.createLinearGradient(r.x, r.y, r.x - r.vx * 3, r.y + 34);
          grad.addColorStop(0, r.color);
          grad.addColorStop(1, "rgba(245, 183, 39, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = r.isHny ? 3.8 : 2.8;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - r.vx * 3, r.y + 34);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.isHny ? 4.2 : 3.2, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.restore();

          if (r.y <= r.targetY || r.vy > -1.2) {
            if (r.isHny) {
              spawnHnyExplosion(r.targetX, r.targetY);
            } else {
              spawnMixedBurst(r.x, r.y, 26, 0.98);
            }
          } else {
            nextRockets.push(r);
          }
        }
        rockets = nextRockets;
      }

      if (hnySparks.length > 0) {
        const aliveHny = [];
        for (const p of hnySparks) {
          p.life += 1;
          if (p.life >= p.maxLife) continue;
          if (p.life < p.holdEnd) {
            p.x += (p.tx - p.x) * 0.14;
            p.y += (p.ty - p.y) * 0.14;
          } else {
            p.vy += 0.055;
            p.x += p.vx;
            p.y += p.vy;
          }
          const twinkle = 0.72 + 0.28 * Math.sin(p.life * 0.35 + p.phase);
          const fade = p.life < p.holdEnd ? 1 : Math.max(0, 1 - (p.life - p.holdEnd) / (p.maxLife - p.holdEnd));
          const alpha = fade * twinkle;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size + 2.3, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(21, 43, 34, 0.62)";
          ctx.fill();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.44, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.restore();
          aliveHny.push(p);
        }
        hnySparks = aliveHny;
      }

      if (burstParticles.length > 0) {
        const alive = [];
        for (const p of burstParticles) {
          p.life += 1;
          if (p.life >= p.maxLife) continue;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.shape === "confetti" ? 0.055 : 0.085;
          p.vx *= 0.986;
          p.rot += p.vrot;
          const alpha = Math.max(0, 1 - p.life / p.maxLife);
          if (p.shape === "candyCane") {
            drawCandyCane(p.x, p.y, p.size, p.rot, alpha);
          } else if (p.shape === "candy") {
            drawWrappedCandy(p.x, p.y, p.size, p.rot, p.color, alpha);
          } else if (p.shape === "confetti") {
            drawConfetti(p.x, p.y, p.size, p.rot, p.color, alpha);
          } else if (p.shape === "spark") {
            drawFireworkSpark(p.x, p.y, p.vx, p.vy, p.size, p.color, alpha);
          } else {
            drawBurstStar(p.x, p.y, p.size, p.rot, p.color, alpha);
          }
          alive.push(p);
        }
        burstParticles = alive;
      }

      if (enabled || isAnyShowActive()) {
        rafId = requestAnimationFrame(tick);
      } else {
        canvas.classList.remove("is-celebrating");
        ctx.clearRect(0, 0, width, height);
      }
    }

    function triggerNewYearShow(originX, originY) {
      for (const id of showTimers) clearTimeout(id);
      showTimers = [];
      canvas.classList.add("is-celebrating");

      spawnMixedBurst(originX, originY, 32, 1.05);

      const hnyY = Math.max(105, height * 0.22);
      launchRocket(width * 0.5, width * 0.5, hnyY, true);

      const schedule = [
        { delay: 0,    sx: 0.18, tx: 0.20, ty: 0.28 },
        { delay: 280,  sx: 0.82, tx: 0.80, ty: 0.26 },
        { delay: 620,  sx: 0.28, tx: 0.30, ty: 0.34 },
        { delay: 1050, sx: 0.72, tx: 0.70, ty: 0.32 },
        { delay: 1550, sx: 0.50, tx: 0.50, ty: 0.30 },
      ];
      for (const s of schedule) {
        const tid = setTimeout(() => {
          launchRocket(width * s.sx, width * s.tx, Math.max(105, height * s.ty), false);
          startLoop();
        }, s.delay);
        showTimers.push(tid);
      }

      flurryBoost = 2.6;
      startLoop();
    }

    function syncButton() {
      if (!toggleBtn) return;
      toggleBtn.classList.toggle("is-active", enabled);
      toggleBtn.setAttribute("aria-pressed", String(enabled));
    }

    function setEnabled(next) {
      enabled = next;
      syncButton();
      document.body.classList.toggle("snow-active", enabled);
      if (enabled) {
        if (flakes.length === 0) createFlakes();
        startLoop();
      } else if (!isAnyShowActive()) {
        stopLoop();
        ctx.clearRect(0, 0, width, height);
      }
    }

    resize();
    createFlakes();
    syncButton();
    requestAnimationFrame(() => {
      if (enabled) document.body.classList.add("snow-active");
    });
    startLoop();

    window.addEventListener("resize", () => {
      resize();
      if (flakes.length === 0 || Math.abs(width - lastGenWidth) > 80) {
        createFlakes();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        lastTime = 0;
      } else if (enabled || isAnyShowActive()) {
        lastTime = 0;
        startLoop();
      }
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        setEnabled(!enabled);
      });
    }

    return { triggerNewYearShow };
  }

  function initWinterMusic() {
    const toggleBtn = el.musicToggleBtn;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!toggleBtn || !AudioCtx) {
      if (toggleBtn) toggleBtn.hidden = true;
      return null;
    }

    const PEAK_GAIN = 0.22;
    const TEMPO_BPM = 104;
    const BEAT_SEC = 60 / TEMPO_BPM;
    const LOOKAHEAD_SEC = 0.25;
    const TICK_MS = 90;

    const N = {
      C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59,
      C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71,
      C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, B5: 83,
      C6: 84, D6: 86, E6: 88, G6: 91,
    };

    // [beat, midi, durationBeats, velocity, voice]
    const SCORE = [];
    function add(beat, midi, dur, vel, voice) {
      SCORE.push([beat, midi, dur, vel, voice || "melody"]);
    }

    const melodyA = [
      [0, N.E5, 1], [1, N.E5, 1], [2, N.E5, 2],
      [4, N.E5, 1], [5, N.E5, 1], [6, N.E5, 2],
      [8, N.E5, 1], [9, N.G5, 1], [10, N.C5, 1.5], [11.5, N.D5, 0.5],
      [12, N.E5, 4],
      [16, N.F5, 1], [17, N.F5, 1], [18, N.F5, 1.5], [19.5, N.F5, 0.5],
      [20, N.F5, 1], [21, N.E5, 1], [22, N.E5, 1], [23, N.E5, 0.5], [23.5, N.E5, 0.5],
      [24, N.E5, 1], [25, N.D5, 1], [26, N.D5, 1], [27, N.E5, 1],
      [28, N.D5, 2], [30, N.G5, 2],
      [32, N.E5, 1], [33, N.E5, 1], [34, N.E5, 2],
      [36, N.E5, 1], [37, N.E5, 1], [38, N.E5, 2],
      [40, N.E5, 1], [41, N.G5, 1], [42, N.C5, 1.5], [43.5, N.D5, 0.5],
      [44, N.E5, 4],
      [48, N.F5, 1], [49, N.F5, 1], [50, N.F5, 1.5], [51.5, N.F5, 0.5],
      [52, N.F5, 1], [53, N.E5, 1], [54, N.E5, 1], [55, N.E5, 0.5], [55.5, N.E5, 0.5],
      [56, N.G5, 1], [57, N.G5, 1], [58, N.F5, 1], [59, N.D5, 1],
      [60, N.C5, 4],
    ];
    for (const [b, m, d] of melodyA) {
      add(b, m, d, 0.52, "melody");
    }

    const bassBarsA = [
      [N.C4, N.G4], [N.C4, N.G4], [N.C4, N.G4], [N.C4, N.G4],
      [N.F3, N.C4], [N.C4, N.G4], [N.G3, N.D4], [N.G3, N.D4],
      [N.C4, N.G4], [N.C4, N.G4], [N.C4, N.G4], [N.C4, N.G4],
      [N.F3, N.C4], [N.C4, N.G4], [N.G3, N.D4], [N.C4, N.G4],
    ];
    bassBarsA.forEach(([root, fifth], bar) => {
      const b0 = bar * 4;
      add(b0, root, 2.2, 0.2, "bass");
      add(b0 + 2, fifth, 1.8, 0.14, "bass");
    });

    const lullabyChords = [
      { root: N.A3, arp: [N.E4, N.A4, N.C5, N.G5, N.E5, N.C5, N.A4, N.E4] },
      { root: N.F3, arp: [N.C4, N.F4, N.A4, N.E5, N.C5, N.A4, N.F4, N.C4] },
      { root: N.C4, arp: [N.G4, N.B4, N.E5, N.G5, N.E5, N.B4, N.G4, N.E4] },
      { root: N.G3, arp: [N.D4, N.G4, N.B4, N.E5, N.D5, N.B4, N.G4, N.D4] },
      { root: N.A3, arp: [N.E4, N.A4, N.C5, N.E5, N.G5, N.E5, N.C5, N.A4] },
      { root: N.F3, arp: [N.C4, N.F4, N.A4, N.C5, N.E5, N.C5, N.A4, N.F4] },
      { root: N.C4, arp: [N.G4, N.C5, N.E5, N.B5, N.G5, N.E5, N.C5, N.G4] },
      { root: N.G3, arp: [N.D4, N.G4, N.B4, N.D5, N.G5, N.D5, N.B4, N.G4] },
    ];
    lullabyChords.forEach((ch, idx) => {
      const b0 = 64 + idx * 4;
      add(b0, ch.root, 3.8, 0.21, "bass");
      ch.arp.forEach((m, step) => {
        const vel = step === 3 || step === 4 ? 0.36 : 0.26;
        add(b0 + step * 0.5, m, 1.35, vel, "melody");
      });
    });

    SCORE.sort((a, b) => a[0] - b[0]);
    const TOTAL_BEATS = 96;

    let audioCtx = null;
    let masterGain = null;
    let toneFilter = null;
    let isPlaying = false;
    let timerId = null;
    let nextNoteIdx = 0;
    let loopStartTime = 0;
    let savedLoopOffsetBeats = 0;

    function midiToHz(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    function ensureAudioGraph() {
      if (audioCtx) return;
      audioCtx = new AudioCtx();

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      masterGain.connect(audioCtx.destination);

      toneFilter = audioCtx.createBiquadFilter();
      toneFilter.type = "lowpass";
      toneFilter.frequency.setValueAtTime(2600, audioCtx.currentTime);
      toneFilter.Q.setValueAtTime(0.7, audioCtx.currentTime);
      toneFilter.connect(masterGain);

      const delayNode = audioCtx.createDelay(1.0);
      delayNode.delayTime.setValueAtTime(0.29, audioCtx.currentTime);

      const delayFilter = audioCtx.createBiquadFilter();
      delayFilter.type = "lowpass";
      delayFilter.frequency.setValueAtTime(1800, audioCtx.currentTime);

      const feedbackGain = audioCtx.createGain();
      feedbackGain.gain.setValueAtTime(0.24, audioCtx.currentTime);

      const wetGain = audioCtx.createGain();
      wetGain.gain.setValueAtTime(0.26, audioCtx.currentTime);

      toneFilter.connect(delayNode);
      delayNode.connect(delayFilter);
      delayFilter.connect(feedbackGain);
      feedbackGain.connect(delayNode);
      delayFilter.connect(wetGain);
      wetGain.connect(masterGain);
    }

    function playMusicBoxNote(midi, startTime, durationSec, velocity) {
      if (!audioCtx || !toneFilter) return;
      const freq = midiToHz(midi);
      const decay = Math.max(1.2, durationSec * 2.1);
      const endTime = startTime + decay + 0.08;

      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(velocity, startTime + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);
      env.connect(toneFilter);

      const osc1 = audioCtx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc1.connect(env);

      const g2 = audioCtx.createGain();
      g2.gain.setValueAtTime(0.11, startTime);
      const osc2 = audioCtx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      osc2.connect(g2);
      g2.connect(env);

      const g3 = audioCtx.createGain();
      g3.gain.setValueAtTime(0.03, startTime);
      const osc3 = audioCtx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.setValueAtTime(freq * 3, startTime);
      osc3.connect(g3);
      g3.connect(env);

      osc1.onended = () => {
        try {
          osc1.disconnect();
          osc2.disconnect();
          osc3.disconnect();
          g2.disconnect();
          g3.disconnect();
          env.disconnect();
        } catch {}
      };

      osc1.start(startTime);
      osc2.start(startTime);
      osc3.start(startTime);
      osc1.stop(endTime);
      osc2.stop(endTime);
      osc3.stop(endTime);
    }

    function playWarmBass(midi, startTime, durationSec, velocity) {
      if (!audioCtx || !toneFilter) return;
      const freq = midiToHz(midi);
      const decay = Math.max(0.9, durationSec * 1.45);
      const endTime = startTime + decay + 0.06;

      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(velocity, startTime + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);
      env.connect(toneFilter);

      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      osc.connect(env);

      osc.onended = () => {
        try {
          osc.disconnect();
          env.disconnect();
        } catch {}
      };

      osc.start(startTime);
      osc.stop(endTime);
    }

    function schedulerTick() {
      if (!isPlaying || !audioCtx) return;
      const horizon = audioCtx.currentTime + LOOKAHEAD_SEC;
      let guard = 0;
      while (guard < 32) {
        guard += 1;
        const ev = SCORE[nextNoteIdx];
        const noteTime = loopStartTime + ev[0] * BEAT_SEC;
        if (noteTime > horizon) break;
        if (noteTime >= audioCtx.currentTime - 0.05) {
          const t = Math.max(audioCtx.currentTime, noteTime);
          const durSec = ev[2] * BEAT_SEC;
          if (ev[4] === "bass") {
            playWarmBass(ev[1], t, durSec, ev[3]);
          } else {
            playMusicBoxNote(ev[1], t, durSec, ev[3]);
          }
        }
        nextNoteIdx += 1;
        if (nextNoteIdx >= SCORE.length) {
          nextNoteIdx = 0;
          loopStartTime += TOTAL_BEATS * BEAT_SEC;
        }
      }
    }

    function stopScheduler() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function syncButton() {
      toggleBtn.classList.toggle("is-active", isPlaying);
      toggleBtn.setAttribute("aria-pressed", String(isPlaying));
    }

    function startMusic() {
      ensureAudioGraph();
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      const now = audioCtx.currentTime;
      isPlaying = true;
      syncButton();
      loopStartTime = now - savedLoopOffsetBeats * BEAT_SEC;
      nextNoteIdx = SCORE.findIndex((ev) => ev[0] >= savedLoopOffsetBeats);
      if (nextNoteIdx === -1) nextNoteIdx = 0;

      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(PEAK_GAIN, now + 0.35);

      stopScheduler();
      schedulerTick();
      timerId = setInterval(schedulerTick, TICK_MS);
    }

    function stopMusic() {
      if (!audioCtx) {
        isPlaying = false;
        syncButton();
        return;
      }
      const now = audioCtx.currentTime;
      savedLoopOffsetBeats = ((now - loopStartTime) / BEAT_SEC) % TOTAL_BEATS;
      if (savedLoopOffsetBeats < 0 || !Number.isFinite(savedLoopOffsetBeats)) {
        savedLoopOffsetBeats = 0;
      }
      isPlaying = false;
      syncButton();
      stopScheduler();

      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.22);
    }

    function playSparkleChime() {
      if (!isPlaying || !audioCtx || audioCtx.state !== "running") return;
      const notes = [N.C5, N.E5, N.G5, N.B5, N.D6, N.G6];
      const baseTime = audioCtx.currentTime + 0.01;
      notes.forEach((m, i) => {
        playMusicBoxNote(m, baseTime + i * 0.055, 0.9, 0.3);
      });
    }

    toggleBtn.addEventListener("click", () => {
      if (isPlaying) {
        stopMusic();
      } else {
        startMusic();
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (!audioCtx || !isPlaying) return;
      if (document.hidden) {
        stopScheduler();
        if (audioCtx.state === "running") {
          audioCtx.suspend().catch(() => {});
        }
      } else {
        audioCtx.resume().catch(() => {});
        stopScheduler();
        schedulerTick();
        timerId = setInterval(schedulerTick, TICK_MS);
      }
    });

    syncButton();
    return { playSparkleChime };
  }

  function openFromUrlParams() {
    let params = new URLSearchParams(window.location.search);
    if (!params.get("f") && window.location.hash && window.location.hash.includes("f=")) {
      params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    }
    const rawFid = params.get("f");
    if (!rawFid) return;
    const fid = Number(rawFid);
    if (!Number.isInteger(fid) || !FAMILY_MAP.has(fid)) return;

    const fam = FAMILY_MAP.get(fid);
    const reqCohort = params.get("c");
    let cohort = null;
    if (reqCohort && Array.isArray(fam.members[reqCohort]) && fam.members[reqCohort].length > 0) {
      cohort = reqCohort;
    } else {
      const newest = getNewestMember(fam);
      if (!newest) return;
      cohort = newest.cohort;
    }
    const names = fam.members[cohort];
    const rawIdx = params.get("i");
    const idx = rawIdx !== null ? Number(rawIdx) : 0;
    const name = Number.isInteger(idx) && idx >= 0 && idx < names.length ? names[idx] : names[0];

    if (state.view === "cards") {
      const filtered = getFilteredFamilies();
      const famIdx = filtered.findIndex((item) => item.id === fam.id);
      if (famIdx !== -1) {
        state.cardsPage = Math.floor(famIdx / CARDS_PER_PAGE) + 1;
        renderContent();
      }
    }
    highlightFamilyRow(fam.id);
    openLineageModal(fam.id, cohort, name);
  }

  renderHeader();
  renderTableHead();
  renderContent();
  bindEvents();
  openFromUrlParams();
  const snowController = initSnowfall();
  const musicController = initWinterMusic();

  if (el.treeStarTrigger && snowController) {
    let hnyFadeTimer = null;
    let hnyHideTimer = null;

    function dismissHnyOverlay() {
      if (!el.hnyOverlay || el.hnyOverlay.hidden) return;
      clearTimeout(hnyFadeTimer);
      clearTimeout(hnyHideTimer);
      el.hnyOverlay.classList.add("is-leaving");
      hnyHideTimer = setTimeout(() => {
        el.hnyOverlay.hidden = true;
        el.hnyOverlay.classList.remove("is-leaving");
      }, 450);
    }

    function showHnyOverlay() {
      if (!el.hnyOverlay) return;
      clearTimeout(hnyFadeTimer);
      clearTimeout(hnyHideTimer);
      el.hnyOverlay.classList.remove("is-leaving");
      el.hnyOverlay.hidden = false;
      hnyFadeTimer = setTimeout(() => {
        el.hnyOverlay.classList.add("is-leaving");
      }, 4800);
      hnyHideTimer = setTimeout(() => {
        el.hnyOverlay.hidden = true;
        el.hnyOverlay.classList.remove("is-leaving");
      }, 5250);
    }

    function fireStarEasterEgg() {
      el.treeStarTrigger.classList.remove("is-sparkling");
      void el.treeStarTrigger.getBoundingClientRect();
      el.treeStarTrigger.classList.add("is-sparkling");
      const rect = el.treeStarTrigger.getBoundingClientRect();
      snowController.triggerNewYearShow(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (musicController) musicController.playSparkleChime();
      showHnyOverlay();
    }

    el.treeStarTrigger.addEventListener("click", fireStarEasterEgg);
    el.treeStarTrigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fireStarEasterEgg();
      }
    });

    if (el.hnyOverlay) {
      el.hnyOverlay.addEventListener("click", dismissHnyOverlay);
    }
  }
})();
