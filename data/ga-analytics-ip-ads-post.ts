import type { BlogPost } from "./blog-posts";

export const gaAnalyticsIpAdsPost: BlogPost = {
  slug: "google-analytics-ip-ads-2027",
  title: "Google Analytics’teki IP adresi, 1 Şubat 2027’den itibaren Google Ads’e gidebilir",
  excerpt:
    "Google, AEA, Birleşik Krallık ve İsviçre için Analytics’i reklam sinyallerine eklediğini yazdı. 1 Şubat 2027 e-postada var; herkese açık yardım sayfası aynı tarihi henüz koymuyor.",
  category: "Analytics",
  date: "2026-12-02",
  readTime: "8 min",
  language: "tr",
  tableOfContents: true,
  content: `
Google’dan bir e-posta geldi. Başlık sıradan duruyordu: AEA, Birleşik Krallık ve İsviçre’de reklam kişiselleştirme ve ölçüm için kullanılan sinyal kaynaklarına Google Analytics de eklenmiş.

Asıl cümle şuydu. **1 Şubat 2027**’den itibaren Google Ads, bağlı Google Analytics mülkünüzden toplanan IP adreslerini ölçüm ve kişiselleştirme için kullanabilecek. Google, bu adreslerin her zaman şifrelendiğini ve “privacy enhancing technologies” ile saklandığını yazıyor.

Tarihi e-postadan alıyorum. Aynı gün, 2 Aralık 2026’da açtığım [Analytics veri kontrolleri sayfası](https://support.google.com/analytics/answer/17016975?hl=en) IP adreslerinin şifrelenip bağlı Ads hesabına akacağını anlatıyor. Kişiselleştirme ve IP kontrollerinin kesin tarihini ise “bu yıl içinde sonra paylaşılacak” diye bırakıyor. 1 Şubat 2027 şu an o sayfada yok. Tarih değişirse bu yazıyı da güncellerim.

## Bu kelimeler ne demek

**IP adresi**, sitenin “bu istek hangi bağlantıdan geldi” diye gördüğü numaradır. Evdeki wifi’de aynı evdekiler çoğu zaman aynı numarayı paylaşır. Mobil veride numara değişebilir. İsim ya da e-posta değildir. Reklam sistemleri yine de onu bir sinyal olarak kullanabiliyor.

**Bağlı mülk**, Google Analytics mülkünüzü bir Google Ads hesabına bağladığınız anlamına geliyor. Google, bu bağlantının verinin Ads’e akmasını kuran adım olduğunu yazıyor. Bağlantı Analytics’te Admin → Product links → Google Ads links ekranında duruyor. [Bağlama adımları](https://support.google.com/analytics/answer/9379420?hl=en)

**Reklam kişiselleştirme**, reklamın kişiye göre değişmesi. Daha önce baktığınız bir ürünün reklamını tekrar görmek buna örnek. **Ölçüm** ayrı bir iş: reklamın satışa ya da başka bir sonuca bağlanıp bağlanmadığını saymak. E-posta ikisini birden sayıyor.

**Privacy enhancing technologies** ifadesi e-postanın kendi cümlesi. Hangi tekniği kastettiğini bu duyuru söylemiyor, ben de liste uydurmuyorum. AB, İsviçre ve Birleşik Krallık dışındaki kullanıcılar için yardım sayfası daha düz konuşuyor: Ads’e akan IP adresleri şifreleniyor ve yeniden kimliklendirilemeyecek şekilde saklanıyor. Ham IP, spam tespiti gibi temel hizmetler dışında kullanılmıyor, diyor. [AB dışı IP kullanımı](https://support.google.com/analytics/answer/16871531?hl=en)

## Şimdi ne oluyor, e-posta ne diyor

Bugün, AB, İsviçre veya Birleşik Krallık trafiği için Analytics şunu yazıyor. Bu kullanıcılardan gelen IP adresini kaydetmiyor ve saklamıyor. Numara yalnızca kaba konum çıkarmak için kullanılıyor, sonra bırakılıyor. Başka bir iş için kullanılmıyor. [AB, İsviçre veya BK odaklı veri](https://support.google.com/analytics/answer/12017362?hl=en)

Küçük bir kelime farkı var. Bu sayfa “EU” diyor. E-posta “EEA” diyor. AEA, AB ülkelerine İzlanda, Lihtenştayn ve Norveç’i de katar. Google bu farkı, bu IP değişikliği için ayrı bir cümleyle kapatmış değil.

AB dışı kullanıcılar için bugünkü cümle başka. Mülk bir Ads hesabına bağlıysa, Analytics üzerinden toplanan IP adresi o hesaba akabiliyor. Kullanım, Ads ayarlarına, yapılandırmaya ve Ads şartlarına bağlı. [AB dışı IP kullanımı](https://support.google.com/analytics/answer/16871531?hl=en)

E-posta, 1 Şubat 2027’den itibaren AEA, Birleşik Krallık ve İsviçre’de de aynı kapıyı açıyor: bağlı mülkten toplanan IP, Google Ads’te ölçüm ve kişiselleştirme sinyali olabilecek.

[Veri kontrolleri sayfası](https://support.google.com/analytics/answer/17016975?hl=en) aynı yönü tarif ediyor. Google Tag ve SDK’nın otomatik topladığı IP adresleri şifrelenip bağlı Ads hesabına akacak, orada Ads ayarlarına göre kullanılacak. Kesin tarihi sayfa vermiyor.

Analytics raporlarında ham IP görmeye başlayacağınız yazmıyor. Ben de yazmıyorum. Anlatılan yer Google Ads tarafı.

<GaIpBeforeAfter />

## Google bunu neden anlatıyor

Çerezler azaldığı için yapıyorlar, diye yazmayacağım. Bu IP değişikliğine bağlanmış resmi bir cümle bulamadım.

Google’ın kendi gerekçesi, aynı yardım sayfasında duruyor. Analytics ile Ads arasındaki tekrarlayan ayarları sadeleştirmek istiyorlar. Bağlı mülklerde, Ads verisini Analytics’in paylaştığı veri dahil Ads ayarları yönetsin. Analytics ayarları, Analytics içindeki davranış raporlarını yönetsin. Böylece kullanıcının tercihi iki üründe aynı şekilde uygulansın, diyorlar. Veriyi toplayıp toplamama kararının müşteride kaldığını da ekliyorlar. [Veri kontrolleri](https://support.google.com/analytics/answer/17016975?hl=en)

Bu sayfadaki ilk tarihli değişiklik IP değil. **15 Haziran 2026**’dan itibaren Analytics’teki Google sinyalleri ayarı, Ads çerez ve kimliklerinin toplanmasını tek başına yönetmeyecek. O işi Ads tarafındaki Consent Mode üstlenecek. Google sinyalleri ayarı, oturum açmış kullanıcı bilgisiyle davranış raporunu ilişkilendirmeyi yönetmeye devam edecek. Bunu IP haberiyle karıştırmayın. Aynı yazının içindeki kardeş konu.

Reklam kişiselleştirme için de “2026’nın ilerleyen dönemi” diyorlar. Bugün bu kontrol Analytics’te hesap, mülk, Ads bağlantısı ve event katmanlarında duruyor. Plan şu: mülkü Ads’e bağladığınızda, o verinin Ads’te kişiselleştirme için kullanılıp kullanılmayacağını yalnızca Consent Mode’daki \`ad_personalization\` sinyali yönetsin. Bu kısmın kesin tarihi de sayfada yok.

Bir de zaten yürürlükte olan kural var. AEA, Birleşik Krallık ve İsviçre’deki kişiler için [EU user consent policy](https://www.google.com/about/company/user-consent-policy/), yasal olarak gerektiğinde çerez için ve reklam kişiselleştirme amacıyla kişisel verinin toplanması, paylaşılması ve kullanılması için geçerli onay istiyor. Analytics verisini Ads, Search Ads 360 veya Display & Video 360’ta kullanıyorsanız Google bu yükümlülüğün sizin için de geçerli olduğunu ayrıca yazıyor. [Consent ayarlarını kontrol etme](https://support.google.com/analytics/answer/14275483?hl=en)

## Reklam hesabını yöneten biri için

Mülkünüz Ads’e bağlıysa, e-postadaki tarihten sonra Google Ads’in elinde Analytics’ten gelen ek bir sinyal olabilir: şifreli IP. Google bunun ölçüm ve kişiselleştirme için kullanılabileceğini söylüyor. Dönüşümlerin ne kadarının düzeleceği gibi bir rakam vermiyor. Ben de vermiyorum.

Bağlantı yoksa, Google’ın anlattığı bu akış kurulmuyor. Bağlantıyı koparmak başka şeyleri de keser. Ads raporlarındaki Analytics verisi, kitleler ve Analytics key event’lerinden kurulan dönüşümler bu bağlantıyla geliyor. “Sadece IP’yi kapat” diye ayrı bir düğme, baktığım resmi sayfalarda yok. Bağlantıyı yönetme ve kaldırma adımları [Google Ads yardım sayfasında](https://support.google.com/google-ads/answer/7519537?hl=en) duruyor.

Hardal’da server-side ölçüm üstünde çalıştığım için ilk baktığım yer, IP’nin Google’ın tag’ine varmadan kesilip kesilmediği. Bu duyuru, sunucuda kestiğiniz bir alanın Ads’e gitmeyeceğini ayrıca söylemiyor. O yüzden bunu bir kapatma yöntemi diye yazmıyorum.

## Siteye giren biri için

Bir sitede Google Analytics varsa ve o mülk bir Ads hesabına bağlıysa, e-postaya göre 1 Şubat 2027’den itibaren o ziyaretin IP adresi şifreli halde Google Ads’te ölçüm ve kişiselleştirme sinyali olabilir. Analytics raporunda bu numaranın görüneceği anlatılmıyor.

Kendi Google hesabınızda kişiselleştirilmiş reklamları kapatabilirsiniz. My Ad Center, Google servislerinde kişiselleştirilmiş reklamları açıp kapatmanıza izin veriyor. Kapattığınızda Google, hesabınıza kayıtlı bilgi ve etkinliği size reklam göstermek için kullanmıyor. Reklamlar saat, sayfanın konusu gibi genel şeylere göre geliyor. [My Ad Center](https://support.google.com/My-Ad-Center-Help/answer/12155154?hl=en) · [Kişiselleştirilmiş reklamlar kapalıyken ne olur](https://support.google.com/My-Ad-Center-Help/answer/12155656?hl=en)

Bu ayar, Analytics IP değişikliğine özel bir kapatma olarak anlatılmıyor. Genel bir reklam tercihi.

Çerez banner’ında reklam kişiselleştirmeyi reddetmek ayrı bir katman. Onu site sahibi Consent Mode ile Google’a iletiyor. Sıradaki bölüm o sinyaller.

## Ne kontrol edebilirsiniz

<GaIpChecks />

Kesin tarih ve yalnızca IP’ye ait bir anahtar açıklanmadığı için liste, bugün gerçekten var olan kontroller.

1. **Bağlantı var mı?** Analytics’te Admin → Product links → Google Ads links. Bağlı hesaplara bakın. Bağlarken “Enable Personalized Advertising” varsayılan olarak açık geliyor. [Bağlama rehberi](https://support.google.com/analytics/answer/9379420?hl=en)

2. **Kişiselleştirmeyi mülkte bölge bölge kapatmak.** Admin → Data collection and modification → Data collection → Advanced settings to allow for ads personalization. Bir bölgeyi kapatınca o bölgeden gelen event’ler reklam kişiselleştirmesi için işaretlenmiyor. Google buna NPA diyor. Bu anahtar ölçümü kapatmıyor. Analytics raporları duruyor. Geçmiş veriye işlemiyor, bundan sonrası için geçerli. [Kişiselleştirme ayarları](https://support.google.com/analytics/answer/9626162?hl=en)

3. **Tek bir Ads bağlantısında.** Aynı rehber: Google Ads links içinden hesabı seçin, “Enable Personalized Advertising” anahtarını kapatın, Save deyin.

4. **Onay sinyalleri.** AEA trafiği için Analytics, ölçüm onayı olarak \`ad_user_data\`, kişiselleştirme onayı olarak \`ad_personalization\` bekliyor. Admin → Data collection and modification → Consent settings ekranında akış bazında bakılabiliyor. \`ad_personalization\` denied ise kişiselleştirilmiş reklam ve remarketing bu veriyi almıyor. [Consent ayarları](https://support.google.com/analytics/answer/14275483?hl=en) · [Consent mode reference](https://support.google.com/google-ads/answer/13802165?hl=en) · [AEA consent mode güncellemesi](https://support.google.com/google-ads/answer/13695607?hl=en)

   Google, 2026 içinde kişiselleştirme kontrolünün \`ad_personalization\` sinyaline taşınacağını söylüyor. IP’nin ölçüm için kullanımını bu sinyalin durduracağını yazmıyor. \`ad_user_data\` ölçüm onayı. İkisini de “IP anahtarı” diye anlatmıyorum.

5. **Google sinyalleri bölge bazında kapanabiliyor.** Bu ayarı IP paylaşımının anahtarı sanmayın. 15 Haziran 2026’dan itibaren Ads çerez ve kimlik toplamasının ana kontrolü olmaktan çıkıyor. [Bölgesel kontroller](https://support.google.com/analytics/answer/12017362?hl=en)

6. **Sitedeki metin.** EU user consent policy, AEA, Birleşik Krallık ve İsviçre’deki kişiler için geçerli onay ve veriyi kimin aldığının açıkça yazılmasını istiyor. Gizlilik metninizde Analytics verisinin Ads’e gittiği yoksa, buna hukuk ekibinizle bakın. Ben hukuki sonuç çıkarmıyorum. [Politika](https://www.google.com/about/company/user-consent-policy/)

## Kısa kapanış

Elinizde iki kaynak var ve ikisi henüz aynı tarihi söylemiyor. E-posta 1 Şubat 2027 diyor. Herkese açık yardım sayfası yönü anlatıp tarihi sonraya bırakıyor. Bağlı bir Analytics mülkü yönetiyorsanız, bağlantıya, kişiselleştirme anahtarına ve consent sinyallerine bu yıl içinde bir kez bakın. “IP’yi şuradan kapatırsın” diye tek satırlık bir ayar yayınlanırsa, o sayfanın linki bu yazıdakilerden daha net olacak.

## Kaynaklar

- [Updates to Google Analytics Data Controls](https://support.google.com/analytics/answer/17016975?hl=en)
- [EU, Switzerland, or UK-focused data and privacy](https://support.google.com/analytics/answer/12017362?hl=en)
- [Usage of IP address for non-EU, non-Switzerland, or non-UK users](https://support.google.com/analytics/answer/16871531?hl=en)
- [Connect Google Ads to Google Analytics](https://support.google.com/analytics/answer/9379420?hl=en)
- [[GA4] Product linking: Link Google Analytics 4 properties and Google Ads](https://support.google.com/google-ads/answer/7519537?hl=en)
- [Advanced settings to allow for ads personalization](https://support.google.com/analytics/answer/9626162?hl=en)
- [Verify and update consent settings](https://support.google.com/analytics/answer/14275483?hl=en)
- [Consent mode reference](https://support.google.com/google-ads/answer/13802165?hl=en)
- [Updates to consent mode for EEA traffic](https://support.google.com/google-ads/answer/13695607?hl=en)
- [EU user consent policy](https://www.google.com/about/company/user-consent-policy/)
- [Get started with My Ad Center](https://support.google.com/My-Ad-Center-Help/answer/12155154?hl=en)
- [How personalized ads work](https://support.google.com/My-Ad-Center-Help/answer/12155656?hl=en)
`,
};
