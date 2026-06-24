(function () {
  "use strict";

  const STUDENT_KEY = "spy_students";
  const subjects = [
    ["turkish", "Türkçe"],
    ["math", "Matematik"],
    ["science", "Fen Bilimleri"],
    ["social", "Sosyal"],
    ["language", "Yabancı Dil"],
    ["religion", "Din Kültürü"],
    ["paragraph", "Paragraf"]
  ];
  const subjectMap = Object.fromEntries(subjects);
  const subjectOptions = ['<option value="">Ders seç</option>']
    .concat(subjects.map(([value, label]) => `<option value="${value}">${label}</option>`))
    .join("");

  // Excel konu dağılımı: tasarıma dokunmadan sadece konu/alt konu seçenekleri.
  const COURSE_TOPIC_DATA = {
  "5": {
    "turkish": {
      "Sözcükte Anlam": [
        "Gerçek, mecaz ve terim anlam",
        "Eş anlamlı, zıt anlamlı ve eş sesli kelimeler",
        "Deyimler ve atasözleri"
      ],
      "Cümlede Anlam": [
        "Cümle tamamlama ve oluşturma",
        "Neden-sonuç, amaç-sonuç, koşul-sonuç",
        "Öznel ve nesnel yargılar"
      ],
      "Yazım Kuralları": [
        "Büyük harflerin yazımı",
        "Sayıların ve kısaltmaların yazımı"
      ],
      "Noktalama İşaretleri": [
        "Nokta, virgül, soru işareti, ünlem",
        "İki nokta, tırnak işareti, kısa çizgi"
      ],
      "Metin Türleri": [
        "Hikâye, masal, fabl, şiir",
        "Bilgilendirici metinler"
      ]
    },
    "paragraph": {
      "Paragrafta Anlam": [
        "Paragrafın konusu",
        "Paragrafın ana fikri"
      ],
      "Paragrafta Yapı": [
        "Giriş, gelişme, sonuç",
        "Paragraf tamamlama"
      ]
    },
    "math": {
      "Doğal Sayılar": [
        "Doğal sayılarla işlemler"
      ],
      "Kesirler": [
        "Kesirleri karşılaştırma ve sıralama",
        "Kesirlerle toplama ve çıkarma"
      ],
      "Ondalık Gösterim": [
        "Ondalık kesirleri okuma ve yazma"
      ],
      "Yüzdeler": [
        "Yüzde kavramı"
      ],
      "Geometri": [
        "Temel geometrik kavramlar",
        "Üçgen ve dörtgenler"
      ],
      "Ölçme": [
        "Uzunluk, zaman ve sıvı ölçme"
      ],
      "Alan Ölçme": [
        "Dikdörtgen ve karenin alanı"
      ],
      "Veri İşleme": [
        "Sıklık tablosu ve sütun grafiği"
      ],
      "Problem Çözme": [
        "Yeni nesil problemler"
      ]
    },
    "science": {
      "Güneş, Dünya ve Ay": [
        "Gök cisimlerinin hareketleri"
      ],
      "Canlılar Dünyası": [
        "Canlıları sınıflandırma"
      ],
      "Kuvvetin Ölçülmesi": [
        "Kuvvet ve dinamometre"
      ],
      "Madde ve Değişim": [
        "Maddenin ayırt edici özellikleri"
      ],
      "Işık ve Ses": [
        "Işığın yayılması"
      ],
      "İnsan ve Çevre": [
        "Çevre sorunları"
      ],
      "Elektrik Devreleri": [
        "Basit elektrik devresi"
      ],
      "Bilimsel Süreç": [
        "Deney ve gözlem"
      ]
    },
    "social": {
      "Birey ve Toplum": [
        "Hak ve sorumluluklar"
      ],
      "Kültür ve Miras": [
        "Millî kültür öğeleri"
      ],
      "İnsanlar, Yerler ve Çevreler": [
        "Harita okuryazarlığı"
      ],
      "Bilim, Teknoloji ve Toplum": [
        "Teknolojinin etkileri"
      ],
      "Üretim, Dağıtım ve Tüketim": [
        "Ekonomik faaliyetler"
      ],
      "Etkin Vatandaşlık": [
        "Demokrasi ve katılım"
      ],
      "Küresel Bağlantılar": [
        "Ülkeler arası ilişkiler"
      ],
      "Değerler Eğitimi": [
        "Saygı, sorumluluk, yardımlaşma"
      ]
    },
    "language": {
      "Hello": [
        "Greetings and introductions"
      ],
      "My Town": [
        "Places in town"
      ],
      "Games and Hobbies": [
        "Likes and dislikes"
      ],
      "Daily Routine": [
        "Daily activities"
      ],
      "Health": [
        "Illnesses and suggestions"
      ],
      "Movies": [
        "Movie types"
      ],
      "Party Time": [
        "Invitations"
      ],
      "Fitness": [
        "Sports and abilities"
      ]
    },
    "religion": {
      "Allah İnancı": [
        "Allah'ın varlığı ve birliği"
      ],
      "İbadet": [
        "Namaz ve dua"
      ],
      "Ahlak": [
        "Güzel davranışlar"
      ],
      "Hz. Muhammed": [
        "Peygamberimizin örnekliği"
      ],
      "Kur'an-ı Kerim": [
        "Kur'an'ın temel özellikleri"
      ],
      "Değerler": [
        "Sevgi, saygı ve yardımlaşma"
      ]
    }
  },
  "6": {
    "turkish": {
      "Sözcükte Anlam": [
        "Çok anlamlılık",
        "Deyim, atasözü ve özdeyiş"
      ],
      "Cümlede Anlam": [
        "Karşılaştırma, benzetme, örneklendirme",
        "Yakın anlamlı ve çelişen cümleler"
      ],
      "İsimler": [
        "Varlıkların oluşuna ve sayısına göre isimler"
      ],
      "Sıfatlar": [
        "Niteleme ve belirtme sıfatları"
      ],
      "Zamirler": [
        "Kişi, işaret, belgisiz ve soru zamirleri"
      ],
      "Edat-Bağlaç-Ünlem": [
        "Görevli kelimeler"
      ],
      "Yazım Kuralları": [
        "Ki, de, mi yazımı",
        "Birleşik kelimelerin yazımı"
      ],
      "Noktalama İşaretleri": [
        "Virgül, noktalı virgül, iki nokta"
      ],
      "Metin Türleri": [
        "Anı, mektup, gezi yazısı"
      ]
    },
    "paragraph": {
      "Paragrafta Anlam": [
        "Yardımcı düşünce",
        "Başlık bulma"
      ],
      "Paragrafta Yapı": [
        "Akışı bozan cümle"
      ],
      "Paragrafta Anlatım": [
        "Anlatıcı ve bakış açısı"
      ]
    },
    "math": {
      "Doğal Sayılar": [
        "Çarpanlar ve katlar"
      ],
      "Kümeler": [
        "Küme kavramı"
      ],
      "Tam Sayılar": [
        "Tam sayıları karşılaştırma"
      ],
      "Kesirler": [
        "Kesirlerle işlemler"
      ],
      "Ondalık Gösterim": [
        "Ondalıklarla işlemler"
      ],
      "Oran": [
        "Oran kavramı"
      ],
      "Cebirsel İfadeler": [
        "Basit cebirsel ifadeler"
      ],
      "Veri Analizi": [
        "Aritmetik ortalama ve açıklık"
      ],
      "Açılar": [
        "Açı ölçme ve açı çeşitleri"
      ],
      "Alan Ölçme": [
        "Paralelkenar ve üçgen alanı"
      ],
      "Çember": [
        "Çemberin uzunluğu"
      ]
    },
    "science": {
      "Güneş Sistemi": [
        "Gezegenler"
      ],
      "Vücudumuzdaki Sistemler": [
        "Destek ve hareket sistemi"
      ],
      "Kuvvet ve Hareket": [
        "Bileşke kuvvet"
      ],
      "Madde ve Isı": [
        "Yoğunluk ve ısı yalıtımı"
      ],
      "Ses ve Özellikleri": [
        "Sesin yayılması"
      ],
      "Elektrik": [
        "Elektriksel direnç"
      ],
      "Bitki ve Hayvanlarda Üreme": [
        "Büyüme ve gelişme"
      ],
      "Araştırma Becerileri": [
        "Grafik yorumlama"
      ]
    },
    "social": {
      "Birey ve Toplum": [
        "Sosyal roller"
      ],
      "Kültür ve Miras": [
        "Türk tarihine yolculuk"
      ],
      "İnsanlar, Yerler ve Çevreler": [
        "Türkiye'nin coğrafi özellikleri"
      ],
      "Bilim ve Teknoloji": [
        "Bilimsel gelişmeler"
      ],
      "Üretim ve Tüketim": [
        "Kaynaklar ve meslekler"
      ],
      "Yönetim": [
        "Demokratik yönetim"
      ],
      "Küresel Bağlantılar": [
        "Uluslararası ilişkiler"
      ],
      "Değerler Eğitimi": [
        "Sorumluluk ve dayanışma"
      ]
    },
    "language": {
      "Life": [
        "Daily routines"
      ],
      "Yummy Breakfast": [
        "Food and drinks"
      ],
      "Downtown": [
        "Comparatives"
      ],
      "Weather and Emotions": [
        "Weather expressions"
      ],
      "At the Fair": [
        "Feelings and opinions"
      ],
      "Occupations": [
        "Jobs"
      ],
      "Holidays": [
        "Past activities"
      ],
      "Bookworms": [
        "Reading habits"
      ]
    },
    "religion": {
      "Peygamber ve İlahi Kitap": [
        "Peygamberlik"
      ],
      "Namaz": [
        "Namaz ibadeti"
      ],
      "Zekât ve Sadaka": [
        "Paylaşma ve yardımlaşma"
      ],
      "Hz. Muhammed": [
        "Örnek davranışlar"
      ],
      "Kur'an-ı Kerim": [
        "Kur'an'da öğütler"
      ],
      "Ahlak": [
        "Doğruluk ve güvenilirlik"
      ]
    }
  },
  "7": {
    "turkish": {
      "Sözcükte Anlam": [
        "Soyut-somut, genel-özel anlam",
        "Söz sanatları"
      ],
      "Cümlede Anlam": [
        "Cümlede duygu ve kavramlar",
        "Cümle yorumlama"
      ],
      "Fiiller": [
        "Fiilde anlam ve kip",
        "Fiilde kişi ve olumsuzluk"
      ],
      "Zarflar": [
        "Durum, zaman, miktar, yer-yön ve soru zarfları"
      ],
      "Fiilde Yapı": [
        "Basit, türemiş ve birleşik fiiller"
      ],
      "Anlatım Bozuklukları": [
        "Anlama dayalı bozukluklar"
      ],
      "Yazım Kuralları": [
        "Ek fiil ve birleşik fiil yazımı"
      ],
      "Noktalama İşaretleri": [
        "Tırnak, yay ayraç, kesme işareti"
      ],
      "Metin Türleri": [
        "Deneme, sohbet, makale"
      ]
    },
    "paragraph": {
      "Paragrafta Anlam": [
        "Ana düşünce ve yardımcı düşünce"
      ],
      "Paragrafta Anlatım": [
        "Anlatım biçimleri"
      ],
      "Paragrafta Yapı": [
        "Cümlelerin sıralanması"
      ],
      "Görsel/Tablo Yorumlama": [
        "Grafik ve tablo okuma"
      ]
    },
    "math": {
      "Tam Sayılar": [
        "Tam sayılarla işlemler"
      ],
      "Rasyonel Sayılar": [
        "Rasyonel sayılarla işlemler"
      ],
      "Oran ve Orantı": [
        "Doğru ve ters orantı"
      ],
      "Yüzdeler": [
        "Yüzde problemleri"
      ],
      "Cebirsel İfadeler": [
        "Cebirsel ifadelerde işlemler"
      ],
      "Eşitlik ve Denklem": [
        "Birinci dereceden denklemler"
      ],
      "Doğrular ve Açılar": [
        "Açı ilişkileri"
      ],
      "Çokgenler": [
        "Düzgün çokgenler"
      ],
      "Çember ve Daire": [
        "Çevre ve alan"
      ],
      "Veri Analizi": [
        "Çizgi grafiği ve ortalama"
      ],
      "Problem Çözme": [
        "Mantık ve muhakeme"
      ]
    },
    "science": {
      "Güneş Sistemi ve Ötesi": [
        "Uzay araştırmaları"
      ],
      "Hücre ve Bölünmeler": [
        "Hücre, mitoz, mayoz"
      ],
      "Kuvvet ve Enerji": [
        "İş, enerji ve sürtünme"
      ],
      "Saf Madde ve Karışımlar": [
        "Atom, molekül, karışım"
      ],
      "Işığın Maddeyle Etkileşimi": [
        "Yansıma, kırılma, mercek"
      ],
      "Canlılarda Üreme": [
        "İnsanda üreme ve gelişme"
      ],
      "Elektrik Devreleri": [
        "Seri ve paralel bağlama"
      ],
      "Çevre Bilimi": [
        "Ekosistemler"
      ]
    },
    "social": {
      "İletişim ve İnsan İlişkileri": [
        "Etkili iletişim"
      ],
      "Türk Tarihine Yolculuk": [
        "Osmanlı kuruluş ve yükseliş"
      ],
      "Ülkemizde Nüfus": [
        "Nüfus ve yerleşme"
      ],
      "Bilim, Teknoloji ve Toplum": [
        "Buluşlar ve yenilikler"
      ],
      "Ekonomi ve Sosyal Hayat": [
        "Üretim ve meslekler"
      ],
      "Yaşayan Demokrasi": [
        "Hak, özgürlük ve sorumluluk"
      ],
      "Ülkeler Arası Köprüler": [
        "Kültürel etkileşim"
      ],
      "Değerler Eğitimi": [
        "Adalet ve eşitlik"
      ]
    },
    "language": {
      "Appearance and Personality": [
        "Describing people"
      ],
      "Sports": [
        "Past and present habits"
      ],
      "Biographies": [
        "Simple past tense"
      ],
      "Wild Animals": [
        "Giving reasons"
      ],
      "Television": [
        "Preferences and opinions"
      ],
      "Celebrations": [
        "Invitations and offers"
      ],
      "Dreams": [
        "Future predictions"
      ],
      "Public Buildings": [
        "Directions and needs"
      ]
    },
    "religion": {
      "Melek ve Ahiret İnancı": [
        "İnanç esasları"
      ],
      "Hac ve Kurban": [
        "İbadetlerin anlamı"
      ],
      "Ahlaki Davranışlar": [
        "Güzel ahlak"
      ],
      "Hz. Muhammed": [
        "Bir insan ve peygamber olarak Hz. Muhammed"
      ],
      "Kur'an-ı Kerim": [
        "Kur'an'da insan ve toplum"
      ],
      "Değerler": [
        "Sabır, şükür, kanaat"
      ]
    }
  },
  "8": {
    "turkish": {
      "Sözcükte Anlam": [
        "Anlam ilişkileri ve sözcük yorumu"
      ],
      "Cümlede Anlam": [
        "Kesin yargı, çıkarım, varsayım",
        "Cümle birleştirme ve dönüştürme"
      ],
      "Fiilimsiler": [
        "İsim-fiil, sıfat-fiil, zarf-fiil"
      ],
      "Cümlenin Ögeleri": [
        "Temel ve yardımcı ögeler"
      ],
      "Fiilde Çatı": [
        "Özne-yüklem ve nesne-yüklem ilişkisi"
      ],
      "Cümle Türleri": [
        "Yüklemin türüne, yerine, anlamına ve yapısına göre cümleler"
      ],
      "Anlatım Bozuklukları": [
        "Dil bilgisine dayalı bozukluklar"
      ],
      "Yazım Kuralları": [
        "Tüm yazım kuralları genel tekrar"
      ],
      "Noktalama İşaretleri": [
        "Tüm noktalama işaretleri genel tekrar"
      ],
      "Metin Türleri": [
        "LGS düzeyi metin türleri"
      ],
      "Sözel Mantık": [
        "Mantık-muhakeme soruları"
      ]
    },
    "paragraph": {
      "Paragrafta Anlam": [
        "Ana fikir, yardımcı fikir, çıkarım"
      ],
      "Paragrafta Yapı": [
        "Paragraf oluşturma, tamamlama, akış"
      ],
      "Paragrafta Anlatım": [
        "Anlatım teknikleri ve düşünceyi geliştirme yolları"
      ],
      "Yeni Nesil Paragraf": [
        "Görsel, grafik, tablo ve çoklu metin yorumlama"
      ]
    },
    "math": {
      "Çarpanlar ve Katlar": [
        "EBOB-EKOK"
      ],
      "Üslü İfadeler": [
        "Üslü sayılarla işlemler"
      ],
      "Kareköklü İfadeler": [
        "Kareköklü sayılar"
      ],
      "Veri Analizi": [
        "Grafik yorumlama"
      ],
      "Olasılık": [
        "Basit olayların olasılığı"
      ],
      "Cebirsel İfadeler": [
        "Çarpanlara ayırma"
      ],
      "Denklemler": [
        "Birinci dereceden denklemler"
      ],
      "Eşitsizlikler": [
        "Birinci dereceden eşitsizlikler"
      ],
      "Üçgenler": [
        "Üçgende kenar, açı ve yardımcı elemanlar"
      ],
      "Dönüşüm Geometrisi": [
        "Öteleme, yansıma, dönme"
      ],
      "Geometrik Cisimler": [
        "Prizmalar ve hacim"
      ]
    },
    "science": {
      "Mevsimler ve İklim": [
        "Mevsimlerin oluşumu"
      ],
      "DNA ve Genetik Kod": [
        "Kalıtım"
      ],
      "Basınç": [
        "Katı, sıvı ve gaz basıncı"
      ],
      "Madde ve Endüstri": [
        "Periyodik sistem ve kimyasal tepkimeler"
      ],
      "Basit Makineler": [
        "Kaldıraç, makara, eğik düzlem"
      ],
      "Enerji Dönüşümleri": [
        "Besin zinciri ve fotosentez"
      ],
      "Elektrik Yükleri": [
        "Elektriklenme ve devreler"
      ]
    },
    "social": {
      "Bir Kahraman Doğuyor": [
        "Atatürk'ün hayatı"
      ],
      "Millî Uyanış": [
        "I. Dünya Savaşı ve Mondros"
      ],
      "Millî Bir Destan": [
        "Kurtuluş Savaşı cepheleri"
      ],
      "Atatürkçülük": [
        "İlke ve inkılaplar"
      ],
      "Demokratikleşme": [
        "Çok partili hayata geçiş denemeleri"
      ],
      "Atatürk Dönemi Dış Politika": [
        "Dış politika esasları"
      ],
      "Atatürk'ün Ölümü": [
        "Atatürk sonrası Türkiye"
      ],
      "Çağdaş Türkiye": [
        "Kazanımlar ve değerler"
      ]
    },
    "language": {
      "Friendship": [
        "Invitations and excuses"
      ],
      "Teen Life": [
        "Preferences and routines"
      ],
      "In the Kitchen": [
        "Recipes and process"
      ],
      "On the Phone": [
        "Phone conversations"
      ],
      "The Internet": [
        "Online habits"
      ],
      "Adventures": [
        "Extreme sports"
      ],
      "Tourism": [
        "Places and experiences"
      ],
      "Science": [
        "Inventions and experiments"
      ]
    },
    "religion": {
      "Kader İnancı": [
        "Kader ve kaza"
      ],
      "Zekât ve Sadaka": [
        "Paylaşma bilinci"
      ],
      "Din ve Hayat": [
        "Din, birey ve toplum"
      ],
      "Hz. Muhammed": [
        "Örnek ahlakı"
      ],
      "Kur'an-ı Kerim": [
        "Kur'an'da akıl ve bilgi"
      ],
      "Ahlak ve Değerler": [
        "Güven, sorumluluk, adalet"
      ]
    }
  }
};

  let activeGradeLevel = "";

  const table = document.querySelector(".test-follow-table");
  const tbody = table?.querySelector("tbody");
  if (!tbody) return;

  const modal = document.getElementById("testEntryModal");
  const form = document.getElementById("testEntryForm");
  const closeButton = document.getElementById("testEntryClose");
  const cancelButton = document.getElementById("testEntryCancel");
  const addRowButton = document.getElementById("testEntryAddRow");
  const deleteRowButton = document.getElementById("testEntryDeleteRow");
  const studentNameEl = document.getElementById("testEntryStudentName");
  const messageEl = document.getElementById("testEntryMessage");
  const recentListEl = document.getElementById("testEntryRecentList");
  const draftRowsEl = document.getElementById("testEntryDraftRows");
  const statQuestionEl = document.getElementById("testEntryStatQuestion");
  const statCorrectEl = document.getElementById("testEntryStatCorrect");
  const statWrongEl = document.getElementById("testEntryStatWrong");
  const statSuccessEl = document.getElementById("testEntryStatSuccess");
  const statBestEl = document.getElementById("testEntryStatBest");
  const statBestSubEl = document.getElementById("testEntryStatBestSub");
  const statWorstEl = document.getElementById("testEntryStatWorst");
  const statWorstSubEl = document.getElementById("testEntryStatWorstSub");
  const statFollowTopicEl = document.getElementById("testEntryStatFollowTopic");
  const statFollowTopicSubEl = document.getElementById("testEntryStatFollowTopicSub");
  const statFollowLessonEl = document.getElementById("testEntryStatFollowLesson");
  const statFollowLessonSubEl = document.getElementById("testEntryStatFollowLessonSub");

  let activeStudentKey = "";
  let currentBaseNo = 1;

  function readStudents() {
    if (window.SPYDataStore?.readStudents) return window.SPYDataStore.readStudents();
    try {
      const parsed = JSON.parse(localStorage.getItem(STUDENT_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveStudents(students) {
    if (window.SPYDataStore?.safeSetStudents) {
      window.SPYDataStore.safeSetStudents(students);
      return;
    }
    localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function studentId(student, index) {
    return String(student.id || student.tc || student.name || student.fullName || student.adSoyad || index);
  }

  function studentName(student) {
    return student.name || student.fullName || student.adSoyad || "İsimsiz Talebe";
  }

  function numberValue(value) {
    const clean = String(value ?? "").replace(/[^0-9]/g, "");
    const parsed = Number(clean);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function todayIso() {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60 * 1000);
    return local.toISOString().slice(0, 10);
  }

  function gradeLevelFromClass(className = "") {
    const match = String(className || "").match(/[5-8]/);
    return match ? match[0] : "";
  }

  function mergedTopicData() {
    const merged = {};
    Object.values(COURSE_TOPIC_DATA).forEach((gradeData) => {
      Object.entries(gradeData || {}).forEach(([subjectKey, topics]) => {
        if (!merged[subjectKey]) merged[subjectKey] = {};
        Object.entries(topics || {}).forEach(([topicName, subTopics]) => {
          if (!merged[subjectKey][topicName]) merged[subjectKey][topicName] = [];
          (subTopics || []).forEach((subTopic) => {
            if (!merged[subjectKey][topicName].includes(subTopic)) {
              merged[subjectKey][topicName].push(subTopic);
            }
          });
        });
      });
    });
    return merged;
  }

  const ALL_TOPIC_DATA = mergedTopicData();

  function topicDataForActiveGrade() {
    return COURSE_TOPIC_DATA[activeGradeLevel] || ALL_TOPIC_DATA;
  }

  function uniqueValues(values) {
    return [...new Set((values || []).filter(Boolean).map((value) => String(value).trim()).filter(Boolean))];
  }

  function setDatalistOptions(listEl, values) {
    if (!listEl) return;
    listEl.innerHTML = uniqueValues(values)
      .map((value) => `<option value="${escapeHtml(value)}"></option>`)
      .join("");
  }

  function subjectTopicMap(subjectKey) {
    const gradeData = topicDataForActiveGrade();
    return gradeData?.[subjectKey] || {};
  }

  function updateTopicListsForRow(row, clearSubTopic = false) {
    if (!row) return;
    const subjectKey = row.querySelector(".entry-subject")?.value || "";
    const topicInput = row.querySelector(".entry-topic");
    const subTopicInput = row.querySelector(".entry-subtopic");
    const topicList = row.querySelector(".entry-topic-list");
    const subTopicList = row.querySelector(".entry-subtopic-list");
    const topics = subjectTopicMap(subjectKey);
    const topicNames = Object.keys(topics);

    setDatalistOptions(topicList, topicNames);

    const currentTopic = String(topicInput?.value || "").trim();
    const subTopicOptions = currentTopic && Array.isArray(topics[currentTopic])
      ? topics[currentTopic]
      : Object.values(topics).flat();

    setDatalistOptions(subTopicList, subTopicOptions);

    if (clearSubTopic && subTopicInput) subTopicInput.value = "";
  }

  function ensureFollowData(student) {
    if (!student.testFollow || typeof student.testFollow !== "object" || Array.isArray(student.testFollow)) {
      student.testFollow = {};
    }
    subjects.forEach(([key]) => {
      if (student.testFollow[`${key}Correct`] == null) student.testFollow[`${key}Correct`] = "";
      if (student.testFollow[`${key}Wrong`] == null) student.testFollow[`${key}Wrong`] = "";
    });
    if (!Array.isArray(student.testFollowDetails)) student.testFollowDetails = [];
    return student.testFollow;
  }

  function totalsFor(data) {
    let correct = 0;
    let wrong = 0;
    subjects.forEach(([key]) => {
      correct += numberValue(data[`${key}Correct`]);
      wrong += numberValue(data[`${key}Wrong`]);
    });
    const total = correct + wrong;
    const success = total ? Math.round((correct / total) * 1000) / 10 : 0;
    return { correct, wrong, total, success };
  }

  function formatPercent(value) {
    return `%${Number(value || 0).toFixed(1).replace(".", ",")}`;
  }

  function topSummaryStatus(total, success) {
    if (!total) return "empty";
    if (success >= 85) return "excellent";
    if (success >= 70) return "good";
    if (success >= 50) return "medium";
    if (success >= 35) return "low";
    return "danger";
  }

  function updateTopSummaryArea(students) {
    const summary = Object.fromEntries(subjects.map(([key]) => [key, { correct: 0, wrong: 0, total: 0, success: 0 }]));

    students.forEach((student) => {
      const data = ensureFollowData(student);
      subjects.forEach(([key]) => {
        const correct = numberValue(data[`${key}Correct`]);
        const wrong = numberValue(data[`${key}Wrong`]);
        summary[key].correct += correct;
        summary[key].wrong += wrong;
        summary[key].total += correct + wrong;
      });
    });

    subjects.forEach(([key]) => {
      const item = summary[key];
      item.success = item.total ? Math.round((item.correct / item.total) * 1000) / 10 : 0;
      const totalEl = document.querySelector(`[data-top-summary="${key}-total"]`);
      const correctEl = document.querySelector(`[data-top-summary="${key}-correct"]`);
      const wrongEl = document.querySelector(`[data-top-summary="${key}-wrong"]`);
      const successEl = document.querySelector(`[data-top-summary="${key}-success"]`);
      if (totalEl) totalEl.textContent = String(item.total);
      if (correctEl) correctEl.textContent = String(item.correct);
      if (wrongEl) wrongEl.textContent = String(item.wrong);
      if (successEl) successEl.textContent = formatPercent(item.success);
      const cardEl = document.querySelector(`[data-top-summary-card="${key}"]`);
      if (cardEl) cardEl.dataset.status = topSummaryStatus(item.total, item.success);
    });
  }

  function findStudentByKey(students, key) {
    let found = null;
    students.some((student, index) => {
      if (studentId(student, index) === key) {
        found = student;
        return true;
      }
      return false;
    });
    return found;
  }

  function render() {
    const students = readStudents();
    updateTopSummaryArea(students);
    tbody.innerHTML = "";

    if (!students.length) {
      const emptyRow = document.createElement("tr");
      emptyRow.className = "empty-row";
      emptyRow.innerHTML = `<td colspan="20">Talebe İsim Listesi boş. Talebe eklendiğinde burada otomatik görünecek.</td>`;
      tbody.appendChild(emptyRow);
      return;
    }

    students.forEach((student, index) => {
      const id = studentId(student, index);
      const data = ensureFollowData(student);
      const totals = totalsFor(data);
      const tr = document.createElement("tr");
      tr.dataset.studentKey = id;
      const name = studentName(student);

      const subjectCells = subjects.map(([key]) => {
        return `
          <td class="test-number-cell">${numberValue(data[`${key}Correct`])}</td>
          <td class="test-number-cell">${numberValue(data[`${key}Wrong`])}</td>
        `;
      }).join("");

      tr.innerHTML = `
        <td class="sno-col">${index + 1}</td>
        <td class="name-col"><button class="test-name-button" type="button" data-student-key="${escapeHtml(id)}" title="Veri girişi aç: ${escapeHtml(name)}">${escapeHtml(name)}</button></td>
        ${subjectCells}
        <td class="summary-col total-col" data-total-cell>${totals.total}</td>
        <td class="summary-col" data-correct-cell>${totals.correct}</td>
        <td class="summary-col" data-wrong-cell>${totals.wrong}</td>
        <td class="summary-col" data-success-cell>${formatPercent(totals.success)}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function createDraftRow(no, dateValue = todayIso()) {
    const tr = document.createElement("tr");
    const uniqueId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const topicListId = `test-topic-options-${uniqueId}`;
    const subTopicListId = `test-subtopic-options-${uniqueId}`;
    tr.className = "test-entry-input-row";
    tr.innerHTML = `
      <td><span class="sheet-sno">${no}</span></td>
      <td><input class="entry-date" type="date" value="${escapeHtml(dateValue)}" required /></td>
      <td>
        <select class="entry-subject" required>
          ${subjectOptions}
        </select>
      </td>
      <td><input class="entry-topic" type="text" list="${topicListId}" placeholder="Konu adı" autocomplete="off" /><datalist id="${topicListId}" class="entry-topic-list"></datalist></td>
      <td><input class="entry-subtopic" type="text" list="${subTopicListId}" placeholder="Alt konu adı" autocomplete="off" /><datalist id="${subTopicListId}" class="entry-subtopic-list"></datalist></td>
      <td><input class="entry-question" type="text" value="0" readonly tabindex="-1" /></td>
      <td><input class="entry-correct" type="number" min="0" step="1" inputmode="numeric" placeholder="0" /></td>
      <td><input class="entry-wrong" type="number" min="0" step="1" inputmode="numeric" placeholder="0" /></td>
      <td><output class="sheet-rate entry-rate">%0,0</output></td>
    `;
    updateTopicListsForRow(tr);
    return tr;
  }

  function renumberDraftRows(startNo = currentBaseNo) {
    currentBaseNo = startNo;
    const rows = [...(draftRowsEl?.querySelectorAll(".test-entry-input-row") || [])];
    rows.forEach((row, index) => {
      const badge = row.querySelector(".sheet-sno");
      if (badge) badge.textContent = String(startNo + index);
    });
  }

  function resetDraftRows(startNo = 1) {
    if (!draftRowsEl) return;
    draftRowsEl.innerHTML = "";
    draftRowsEl.appendChild(createDraftRow(startNo));
    renumberDraftRows(startNo);
  }

  function appendDraftRow() {
    if (!draftRowsEl) return;
    const nextNo = currentBaseNo + draftRowsEl.querySelectorAll(".test-entry-input-row").length;
    draftRowsEl.appendChild(createDraftRow(nextNo));
    renumberDraftRows(currentBaseNo);
  }

  function updateRowStats(row) {
    if (!row) return;
    const correct = numberValue(row.querySelector(".entry-correct")?.value);
    const wrong = numberValue(row.querySelector(".entry-wrong")?.value);
    const total = correct + wrong;
    const rate = total ? Math.round((correct / total) * 1000) / 10 : 0;
    const question = row.querySelector(".entry-question");
    const out = row.querySelector(".entry-rate");
    if (question) question.value = String(total);
    if (out) out.textContent = formatPercent(rate);
  }

  function getSuccessLevel(rate) {
    if (rate === null || rate === undefined || Number.isNaN(Number(rate))) return "none";
    const value = Number(rate);
    if (value >= 85) return "excellent";
    if (value >= 70) return "good";
    if (value >= 50) return "medium";
    return "low";
  }

  function setStatCardLevel(valueEl, rate) {
    const card = valueEl?.closest?.(".test-entry-stat-card");
    if (!card) return;
    card.classList.remove("is-level-none", "is-level-low", "is-level-medium", "is-level-good", "is-level-excellent");
    card.classList.add(`is-level-${getSuccessLevel(rate)}`);
  }

  function updateEntryOverview(student) {
    const entries = Array.isArray(student?.testFollowDetails) ? student.testFollowDetails : [];
    const totalRecords = entries.length;
    let totalQuestions = 0;
    let totalCorrect = 0;
    let totalWrong = 0;
    const lessonStats = {};
    const topicStats = {};

    entries.forEach((entry) => {
      const correct = numberValue(entry.correct);
      const wrong = numberValue(entry.wrong);
      const total = numberValue(entry.questionCount || entry.total || (correct + wrong));
      totalQuestions += total;
      totalCorrect += correct;
      totalWrong += wrong;

      const key = entry.subjectKey || "other";
      const lessonName = entry.subjectName || subjectMap[key] || "Ders";
      if (!lessonStats[key]) {
        lessonStats[key] = { correct: 0, total: 0, name: lessonName };
      }
      lessonStats[key].correct += correct;
      lessonStats[key].total += total;

      const topicName = String(entry.topic || "").trim();
      if (topicName) {
        if (!topicStats[topicName]) {
          topicStats[topicName] = { correct: 0, total: 0, name: topicName };
        }
        topicStats[topicName].correct += correct;
        topicStats[topicName].total += total;
      }
    });

    const successRate = totalQuestions ? Math.round((totalCorrect / totalQuestions) * 1000) / 10 : 0;

    let bestName = "-";
    let bestRate = null;
    let worstName = "-";
    let worstRate = null;

    Object.values(lessonStats).forEach((item) => {
      if (!item.total) return;
      const rate = (item.correct / item.total) * 100;
      if (bestRate === null || rate > bestRate) {
        bestRate = rate;
        bestName = item.name;
      }
      if (worstRate === null || rate < worstRate) {
        worstRate = rate;
        worstName = item.name;
      }
    });

    let followTopicName = "-";
    let followTopicRate = null;
    Object.values(topicStats).forEach((item) => {
      if (!item.total) return;
      const rate = (item.correct / item.total) * 100;
      if (followTopicRate === null || rate < followTopicRate) {
        followTopicRate = rate;
        followTopicName = item.name;
      }
    });

    if (statQuestionEl) statQuestionEl.textContent = String(totalQuestions);
    if (statCorrectEl) statCorrectEl.textContent = String(totalCorrect);
    if (statWrongEl) statWrongEl.textContent = String(totalWrong);
    if (statSuccessEl) statSuccessEl.textContent = formatPercent(successRate);

    if (statBestEl) statBestEl.textContent = bestName;
    if (statBestSubEl) statBestSubEl.textContent = bestRate === null ? "Henüz veri yok" : `Başarı ${formatPercent(Math.round(bestRate * 10) / 10)}`;

    if (statWorstEl) statWorstEl.textContent = worstName;
    if (statWorstSubEl) statWorstSubEl.textContent = worstRate === null ? "Henüz veri yok" : `Başarı ${formatPercent(Math.round(worstRate * 10) / 10)}`;

    if (statFollowTopicEl) statFollowTopicEl.textContent = followTopicName;
    if (statFollowTopicSubEl) statFollowTopicSubEl.textContent = followTopicRate === null ? "Henüz veri yok" : `Başarı ${formatPercent(Math.round(followTopicRate * 10) / 10)}`;

    if (statFollowLessonEl) statFollowLessonEl.textContent = worstName;
    if (statFollowLessonSubEl) statFollowLessonSubEl.textContent = worstRate === null ? "Henüz veri yok" : `Başarı ${formatPercent(Math.round(worstRate * 10) / 10)}`;

    setStatCardLevel(statSuccessEl, totalQuestions ? successRate : null);
    setStatCardLevel(statBestEl, bestRate);
    setStatCardLevel(statWorstEl, worstRate);
    setStatCardLevel(statFollowTopicEl, followTopicRate);
    setStatCardLevel(statFollowLessonEl, worstRate);

    renumberDraftRows(totalRecords + 1);
  }

  function renderRecentEntries(student) {
    if (!recentListEl) return;
    const entries = Array.isArray(student?.testFollowDetails) ? student.testFollowDetails : [];
    if (!entries.length) {
      recentListEl.innerHTML = "";
      return;
    }

    const rows = entries.slice().reverse().map((entry, index) => {
      const correct = numberValue(entry.correct);
      const wrong = numberValue(entry.wrong);
      const questionCount = numberValue(entry.questionCount || entry.total || (correct + wrong));
      const rate = questionCount ? Math.round((correct / questionCount) * 1000) / 10 : 0;
      const subjectName = entry.subjectName || subjectMap[entry.subjectKey] || "Ders";
      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(entry.date || "-")}</td>
          <td>${escapeHtml(subjectName)}</td>
          <td>${escapeHtml(entry.topic || "-")}</td>
          <td>${escapeHtml(entry.subTopic || "-")}</td>
          <td>${questionCount}</td>
          <td>${correct}</td>
          <td>${wrong}</td>
          <td>${formatPercent(rate)}</td>
        </tr>
      `;
    }).join("");

    recentListEl.innerHTML = rows;
  }

  function clearEntryForm(baseNo = 1) {
    if (messageEl) messageEl.textContent = "";
    resetDraftRows(baseNo);
  }

  function openEntryModal(key) {
    const students = readStudents();
    const student = findStudentByKey(students, key);
    if (!student || !modal) return;
    activeStudentKey = key;
    activeGradeLevel = gradeLevelFromClass(student.className || student.sinif || student.class || "");
    ensureFollowData(student);
    if (studentNameEl) studentNameEl.textContent = studentName(student);
    clearEntryForm(student.testFollowDetails.length + 1);
    updateEntryOverview(student);
    renderRecentEntries(student);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    // Takvim otomatik açılmasın: tarih alanına otomatik odak verme.
  }

  function closeEntryModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    activeStudentKey = "";
    activeGradeLevel = "";
  }

  tbody.addEventListener("click", (event) => {
    const nameButton = event.target.closest(".test-name-button");
    if (!nameButton) return;
    openEntryModal(nameButton.dataset.studentKey || "");
  });

  draftRowsEl?.addEventListener("input", (event) => {
    const row = event.target.closest(".test-entry-input-row");
    if (!row) return;
    if (event.target.classList.contains("entry-correct") || event.target.classList.contains("entry-wrong")) {
      updateRowStats(row);
    }
    if (event.target.classList.contains("entry-topic")) {
      updateTopicListsForRow(row);
    }
    if (messageEl) messageEl.textContent = "";
  });

  draftRowsEl?.addEventListener("change", (event) => {
    const row = event.target.closest(".test-entry-input-row");
    if (!row) return;
    if (event.target.classList.contains("entry-correct") || event.target.classList.contains("entry-wrong")) {
      updateRowStats(row);
    }
    if (event.target.classList.contains("entry-subject")) {
      row.querySelector(".entry-topic").value = "";
      row.querySelector(".entry-subtopic").value = "";
      updateTopicListsForRow(row);
    }
    if (event.target.classList.contains("entry-topic")) {
      updateTopicListsForRow(row, true);
    }
    if (messageEl) messageEl.textContent = "";
  });

  function deleteDraftRow() {
    if (!draftRowsEl) return;
    const rows = [...draftRowsEl.querySelectorAll(".test-entry-input-row")];

    if (rows.length > 1) {
      rows[rows.length - 1].remove();
      renumberDraftRows(currentBaseNo);
      if (messageEl) messageEl.textContent = "Son giriş satırı silindi.";
      return;
    }

    const row = rows[0];
    if (!row) return;
    row.querySelector(".entry-date").value = todayIso();
    row.querySelector(".entry-subject").value = "";
    row.querySelector(".entry-topic").value = "";
    row.querySelector(".entry-subtopic").value = "";
    updateTopicListsForRow(row);
    row.querySelector(".entry-correct").value = "";
    row.querySelector(".entry-wrong").value = "";
    updateRowStats(row);
    if (messageEl) messageEl.textContent = "Giriş satırı temizlendi.";
    row.querySelector(".entry-subject")?.focus();
  }

  addRowButton?.addEventListener("click", () => {
    appendDraftRow();
    draftRowsEl?.querySelector(".test-entry-input-row:last-child .entry-date")?.focus();
  });

  deleteRowButton?.addEventListener("click", deleteDraftRow);

  closeButton?.addEventListener("click", closeEntryModal);
  cancelButton?.addEventListener("click", closeEntryModal);

  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeEntryModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal?.classList.contains("is-open")) closeEntryModal();
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!activeStudentKey) return;

    const students = readStudents();
    const student = findStudentByKey(students, activeStudentKey);
    if (!student) return;

    const data = ensureFollowData(student);
    const rows = [...(draftRowsEl?.querySelectorAll(".test-entry-input-row") || [])];
    const entriesToSave = [];

    for (const row of rows) {
      const date = row.querySelector(".entry-date")?.value || todayIso();
      const subjectKey = row.querySelector(".entry-subject")?.value || "";
      const topic = String(row.querySelector(".entry-topic")?.value || "").trim();
      const subTopic = String(row.querySelector(".entry-subtopic")?.value || "").trim();
      const correctRaw = row.querySelector(".entry-correct")?.value || "";
      const wrongRaw = row.querySelector(".entry-wrong")?.value || "";
      const hasAny = Boolean(subjectKey || topic || subTopic || String(correctRaw).trim() || String(wrongRaw).trim());
      if (!hasAny) continue;

      if (!subjectKey) {
        if (messageEl) messageEl.textContent = "Dolu satırlarda ders seçimi zorunludur.";
        row.querySelector(".entry-subject")?.focus();
        return;
      }

      const correct = numberValue(correctRaw);
      const wrong = numberValue(wrongRaw);
      entriesToSave.push({
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        date,
        subjectKey,
        subjectName: subjectMap[subjectKey] || subjectKey,
        topic,
        subTopic,
        correct,
        wrong,
        questionCount: correct + wrong,
        createdAt: new Date().toISOString()
      });
    }

    if (!entriesToSave.length) {
      if (messageEl) messageEl.textContent = "Önce en az bir satır doldurunuz.";
      draftRowsEl?.querySelector(".entry-subject")?.focus();
      return;
    }

    entriesToSave.forEach((entry) => {
      student.testFollowDetails.push(entry);
      data[`${entry.subjectKey}Correct`] = String(numberValue(data[`${entry.subjectKey}Correct`]) + entry.correct);
      data[`${entry.subjectKey}Wrong`] = String(numberValue(data[`${entry.subjectKey}Wrong`]) + entry.wrong);
    });

    saveStudents(students);
    render();
    renderRecentEntries(student);
    updateEntryOverview(student);
    clearEntryForm(student.testFollowDetails.length + 1);
    if (messageEl) messageEl.textContent = entriesToSave.length === 1 ? "Kaydedildi." : `${entriesToSave.length} kayıt kaydedildi.`;
    draftRowsEl?.querySelector(".entry-subject")?.focus();
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STUDENT_KEY) render();
  });

  resetDraftRows(1);
  render();
})();
