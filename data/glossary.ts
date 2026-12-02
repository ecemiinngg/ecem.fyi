export type GlossaryLevel = "Temel" | "Orta" | "İleri";

export type GlossaryEntry = {
  slug: string;
  title: string;
  level: GlossaryLevel;
  minutes: number;
  sentences: [string, string] | [string, string, string];
  diagram: string;
  notes?: { text: string; top: string; left: string; tone?: "blush" | "sage" }[];
};

export const glossaryLevels: GlossaryLevel[] = ["Temel", "Orta", "İleri"];

export const glossary: GlossaryEntry[] = [
  {
    slug: "veri-nedir",
    title: "Veri nedir",
    level: "Temel",
    minutes: 1,
    diagram: "record",
    sentences: [
      "Veri, bir olay hakkında tutulan kayıttır.",
      "Bir tıklama, bir sayfa görüntüleme veya bir satın alma veri olabilir.",
      "Ölçüm, bu kayıtları sonradan bakılabilecek biçimde düzenlemektir.",
    ],
  },
  {
    slug: "veri-neden-toplanir",
    title: "Veri neden toplanır",
    level: "Temel",
    minutes: 1,
    diagram: "decide",
    sentences: [
      "Kayıt, olanı sonradan görmeyi sağlar.",
      "Karar, hatırlanan bir his yerine bu kayda bakabilir.",
      "Her şeyi saklamak gerekmez; sorulan soruya yarayan kayıt yeter.",
    ],
  },
  {
    slug: "marketing-verisi",
    title: "Marketing verisi nedir",
    level: "Temel",
    minutes: 1,
    diagram: "marketing",
    sentences: [
      "Marketing verisi, bir kişinin reklam, site veya uygulamayla etkileşimidir.",
      "Hangi temasın ziyaret getirdiğini ve hangisinin dönüşümle bittiğini anlatır.",
    ],
  },
  {
    slug: "event-parametre-oturum",
    title: "Event, parametre, kullanıcı, oturum",
    level: "Temel",
    minutes: 2,
    diagram: "event",
    sentences: [
      "Event, olan eylemdir: sayfa görme, sepete ekleme, satın alma.",
      "Parametre, o eylemin ayrıntısıdır: ürün, değer, sayfa.",
      "Kullanıcı kişiyi, oturum ise bir ziyaretin sınırını tarif eder.",
    ],
  },
  {
    slug: "cerez-first-third",
    title: "Çerez: first-party ve third-party",
    level: "Temel",
    minutes: 2,
    diagram: "cookie",
    notes: [
      { text: "senin siten", top: "18%", left: "6%", tone: "sage" },
      { text: "başka alan", top: "18%", left: "58%", tone: "blush" },
    ],
    sentences: [
      "Çerez, tarayıcının sakladığı küçük bir kayıttır.",
      "First-party çerez, ziyaret edilen sitenin kendi alanına aittir.",
      "Third-party çerez başka bir alandan gelir; tarayıcılar bunu kısıtlar.",
    ],
  },
  {
    slug: "pixel-ve-tag",
    title: "Pixel ve tag",
    level: "Temel",
    minutes: 1,
    diagram: "tag",
    notes: [
      { text: "sayfa", top: "22%", left: "8%", tone: "blush" },
      { text: "kod", top: "22%", left: "40%", tone: "sage" },
    ],
    sentences: [
      "Tag, sayfaya konan ölçüm kodudur.",
      "Pixel, çoğunlukla bir reklam platformunun tag’idir.",
      "Tag çalışınca bir event gönderir.",
    ],
  },
  {
    slug: "datalayer",
    title: "dataLayer",
    level: "Temel",
    minutes: 1,
    diagram: "datalayer",
    notes: [{ text: "site söyler", top: "20%", left: "8%", tone: "blush" }],
    sentences: [
      "dataLayer, sayfanın ölçüm katmanına bıraktığı listedir.",
      "Site olanı yazar; tag bu listeyi okur.",
      "Böylece site ile tag aynı olay adını kullanır.",
    ],
  },
  {
    slug: "gtm",
    title: "GTM: tag, trigger, variable",
    level: "Orta",
    minutes: 2,
    diagram: "gtm",
    notes: [
      { text: "ne", top: "28%", left: "62%", tone: "blush" },
      { text: "ne zaman", top: "48%", left: "62%", tone: "sage" },
    ],
    sentences: [
      "GTM, tag’lerin durduğu kaptır.",
      "Tag ne gönderileceğini, trigger ne zaman çalışacağını söyler.",
      "Variable, o anda kullanılacak değeri tutar.",
    ],
  },
  {
    slug: "ga4",
    title: "GA4: event, rapor, dönüşüm",
    level: "Orta",
    minutes: 2,
    diagram: "ga4",
    sentences: [
      "GA4 olayları kaydeder.",
      "Rapor, bu olayların toplu görünüşüdür.",
      "Dönüşüm, önemli saydığınız bir olayın işaretlenmiş halidir.",
    ],
  },
  {
    slug: "utm-ve-attribution",
    title: "UTM ve attribution temeli",
    level: "Orta",
    minutes: 2,
    diagram: "utm",
    sentences: [
      "UTM, linke eklenen kaynak etiketidir.",
      "Attribution, dönüşümü temaslara paylaştıran kuraldır.",
      "Etiket yoksa kaynak bilinmeyen kalabilir.",
    ],
  },
  {
    slug: "consent-mode",
    title: "Consent ve Consent Mode v2",
    level: "Orta",
    minutes: 2,
    diagram: "consent",
    notes: [
      { text: "önce izin", top: "16%", left: "8%", tone: "blush" },
      { text: "sonra tag", top: "16%", left: "55%", tone: "sage" },
    ],
    sentences: [
      "Consent, kişinin ölçüme izin verip vermediğidir.",
      "Consent Mode v2, izin yokken tag’in ne göndereceğini sınırlar.",
      "İzin sinyali, tag çalışmadan önce gelmelidir.",
    ],
  },
  {
    slug: "sinyal-kaybi",
    title: "Engelleyici, ITP, sinyal kaybı",
    level: "Orta",
    minutes: 2,
    diagram: "signal",
    sentences: [
      "Reklam engelleyici ve ITP, bazı kayıtların tarayıcıdan çıkmasını keser.",
      "Buna sinyal kaybı denir.",
      "Eksik kayıt, olayın hiç olmadığı anlamına gelmez.",
    ],
  },
  {
    slug: "server-side-nedir",
    title: "Server-side tagging nedir",
    level: "İleri",
    minutes: 1,
    diagram: "server",
    sentences: [
      "Server-side tagging, ölçümün bir kısmını sunucuda yapmaktır.",
      "Tarayıcı sunucuya haber verir; sunucu platformlara iletir.",
    ],
  },
  {
    slug: "sgtm",
    title: "sGTM: client, tag, first-party alan",
    level: "İleri",
    minutes: 2,
    diagram: "sgtm",
    notes: [
      { text: "client alır", top: "30%", left: "4%", tone: "sage" },
      { text: "kendi alanın", top: "62%", left: "36%", tone: "blush" },
    ],
    sentences: [
      "sGTM’de client gelen isteği alır.",
      "Tag, o isteği bir platforma yollar.",
      "First-party alan, bu sunucunun kendi alan adınızda durmasıdır.",
    ],
  },
  {
    slug: "first-party-strateji",
    title: "First-party veri stratejisi",
    level: "İleri",
    minutes: 1,
    diagram: "first-party",
    sentences: [
      "First-party veri, kişinin sizinle doğrudan ilişkisinden gelir.",
      "Başka bir sitenin çerezine dayanmaz.",
      "Strateji, bu kaydı izinle ve amaca uygun tutmaktır.",
    ],
  },
  {
    slug: "capi-enhanced",
    title: "Conversions API ve Enhanced Conversions",
    level: "İleri",
    minutes: 2,
    diagram: "capi",
    sentences: [
      "Conversions API, olayı sunucudan reklam platformuna taşır.",
      "Enhanced conversions, izinli müşteri bilgisini dönüşümle eşleştirir.",
      "İkisi tarayıcıdaki kaybı tek başına kapatmaz; sinyali tamamlar.",
    ],
  },
  {
    slug: "bigquery-export",
    title: "BigQuery export",
    level: "İleri",
    minutes: 1,
    diagram: "bigquery",
    sentences: [
      "GA4 export, olayların ham tabloya dökülmesidir.",
      "Arayüzde göremediğiniz kırılımı SQL ile sorarsınız.",
      "Ham tablo hazır raporun yerine geçmez; ayrıntıdır.",
    ],
  },
  {
    slug: "attribution-modelleri",
    title: "Attribution modelleri",
    level: "İleri",
    minutes: 2,
    diagram: "models",
    sentences: [
      "Model, dönüşüm kredisini temaslara bölen kuraldır.",
      "Son tıklama tek teması seçer; başka modeller yolu daha geniş görür.",
      "Model bir gerçek değil, seçilmiş bir kuraldır.",
    ],
  },
  {
    slug: "mmm-incrementality",
    title: "MMM ve incrementality",
    level: "İleri",
    minutes: 2,
    diagram: "mmm",
    sentences: [
      "MMM, toplam sonucu kanallara bağlayan bir modeldir.",
      "Incrementality, kanal olmasaydı sonucun ne kadar değişeceğini sorar.",
      "İkisi de tek bir kullanıcının tag kaydından farklıdır.",
    ],
  },
];

export function glossaryBySlug(slug: string) {
  return glossary.find((entry) => entry.slug === slug);
}
