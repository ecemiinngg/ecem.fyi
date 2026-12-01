import type { BlogPost } from "./blog-posts";

export const metaCustomAttributionPost: BlogPost = {
  slug: "meta-custom-attribution",
  title: "Meta Custom Attribution ile reklamlarınızı kendi modelinize göre optimize etmek",
  excerpt:
    "Meta Custom Attribution nasıl çalışır? AppendAttribution, fbc, order_id ve 48 saatlik gönderim kuralını örnek bir sipariş üzerinden inceleyin.",
  category: "Paid Media",
  date: "2026-12-01",
  readTime: "5 min",
  language: "tr",
  tableOfContents: true,
  content: `
Meta’ya artık “Reklamlarımı benim attribution modelime göre optimize et” diyebiliyorsunuz. 👀

Diyelim ki bir müşteri pazartesi bir Instagram reklamına, çarşamba başka bir Meta reklamına tıkladı. Perşembe de 1.000 TL’lik bir sipariş verdi. İlk tıklamaya öncelik veren modeliniz bu siparişin kredisinin %70’ini pazartesi, %30’unu çarşamba günkü reklama veriyor. **Meta Custom Attribution** ile bu dağılımı Conversions API üzerinden Meta’ya gönderebiliyorsunuz. Bu kaynağı kullanan uygun reklam setlerinde Meta, gönderdiğiniz krediyi hem raporlamada hem reklam dağıtımını optimize etmede kullanabiliyor. [Meta’nın optimizasyon açıklaması](https://fi-fi.facebook.com/business/news/how-metas-ads-system-matches-your-ad-to-the-right-person) · [Ads Manager kurulum rehberi](https://docs.northbeam.io/docs/setting-up-a-meta-custom-attribution-campaign)

Benim burada ilk bakacağım şey tıklama geçmişi. Pazartesi günkü tıklama kaydı çarşamba günü üzerine yazıldıysa, modeliniz daha hesaplamaya başlamadan en önemli girdilerinden birini kaybetmiş demektir.

## Custom Attribution nasıl çalışır?

Önce Meta, normal \`Purchase\` event’ini veri setinde alır. Ardından kendi sisteminiz ya da ölçüm partneriniz, ilgili tıklamalara verdiği krediyi Conversions API (CAPI) üzerinden \`AppendAttribution\` event’i olarak gönderir. Bu event, orijinal satın almaya atıfta bulunur ve Meta’ya reklamın kimliğini, tıklamanın zamanını, kredi payını ve o paya düşen parasal değeri iletir. [Meta entegrasyon rehberi](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution)

Örnekte tek bir \`Purchase\` ve iki \`AppendAttribution\` event’i var. Her iki event de aynı siparişe işaret eder, ancak kendi tıklama bilgilerini taşır.

| Atfedilen tıklama | Kredi payı | Atfedilen değer |
| --- | --- | --- |
| Pazartesi · Instagram reklamı | %70 | 700 TL |
| Çarşamba · İkinci Meta reklamı | %30 | 300 TL |

Bu örnekte \`attribution_value\`, 1.000 TL’lik sipariş tutarının \`attribution_share\` ile çarpılmasıyla hesaplanıyor. Orijinal satın almanın zamanı ile reklam tıklamasının zamanı ayrı alanlarda tutuluyor. [AppendAttribution alan referansı](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution/reference)

## Entegrasyon için hangi veriler gerekiyor?

- **Tıklama kimliği ve zamanı.** Her kredilendirilen tıklama için doğru reklam kimliğini (\`ad_id\`), tıklama zamanını (\`touchpoint_ts\`, Unix saniyesi) ve mevcutsa o tıklamaya karşılık gelen \`user_data.fbc\` değerini kullanın. \`fbclid\` reklamdan gelen URL parametresi, \`fbc\` ise bu tıklama kimliğini taşıyan CAPI alanıdır. Satın alma anında elinizdeki son \`_fbc\` çerezini bütün tıklamalara kopyalamak, eski tıklamaların yanlış reklamla ilişkilendirilmesine yol açabilir. [Meta alan referansı](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution/reference)
- **48 saatlik teslim süresi.** Meta’nın \`AppendAttribution\` event’ini orijinal satın almadan sonraki 48 saat dolmadan alması gerekiyor. Bu süre siparişle başlar. Model hesaplaması, gönderim kuyruğu ve olası yeniden denemeler bu pencereye sığmalı. [Meta alan referansı](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution/reference)
- **Tutarlı sipariş kimliği.** Sipariş sisteminizdeki \`order_id\` değerini \`Purchase\` ile \`AppendAttribution\` arasında tutarlı kullanın. Meta, web event’leri için \`original_event_data.order_id\` alanını isteğe bağlı listeliyor. Buna rağmen aynı siparişi iki akışta bulmak ve hataları incelemek için bu alanı doldurmak iyi bir pratik. [Meta alan referansı](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution/reference)
- **Düzenli dönüşüm hacmi.** Triple Whale günde en az 15 Meta’ya atfedilen dönüşüm, Northbeam ise en iyi sonuç için kendi modelinde günde yaklaşık 50 atfedilen sipariş öneriyor. Bu rakamlar partnerlerin kendi entegrasyonlarına ait. Test hacmini hesaplarken mağazanın toplam sipariş sayısı yerine modelinizin Meta’ya kredi verdiği siparişleri sayın. [Triple Whale rehberi](https://kb.triplewhale.com/en/articles/16302115-quick-start-guide-set-up-meta-custom-attribution-attribution-passback) · [Northbeam rehberi](https://docs.northbeam.io/docs/setting-up-a-meta-custom-attribution-campaign)

## Modelden önce hangi verileri kontrol ederdim?

**Sipariş kapsamı.** Sipariş sistemindeki ölçüme uygun siparişleri Meta’nın aldığı \`Purchase\` event’leriyle karşılaştırın. Satın almaları yalnızca tarayıcıdan gönderiyorsanız, örneğin kullanıcı ödeme sonrası teşekkür sayfasına dönmediğinde event’in ulaşıp ulaşmadığını test edin. Pixel ve CAPI aynı satın almayı gönderiyorsa, her iki kopyada aynı event adı ve \`event_id\` kullanın. Ayrı \`AppendAttribution\` kayıtlarının ise kendi \`event_id\` değerleri olmalı. [Meta deduplication rehberi](https://developers.facebook.com/documentation/ads-commerce/conversions-api/deduplicate-pixel-and-server-events) · [Meta entegrasyon rehberi](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution)

**Tıklama geçmişi ve izinler.** Pazarlama izni verilen bir test yolculuğunda iki farklı Meta reklamına tıklayın ve ödeme tamamlandığında iki kaydın da ilgili siparişle eşleştiğini kontrol edin. İzin verilmeyen akışı ayrıca test ederek tarayıcıdaki seçimlerin sunucu tarafındaki gönderim kararlarına da yansıdığını doğrulayın. Model yalnızca görebildiği tıklamalara kredi verebildiği için kayıplar belirli tarayıcılarda veya ödeme akışlarında yoğunlaşıyorsa, Meta’ya geri gönderdiğiniz sinyal de o eksikliği taşır. [Server-side GTM ve birinci taraf veri rehberi](/blog/server-side-gtm-first-party-data)

**Teslim ve raporlama.** Orijinal sipariş zamanı ile Meta’ya gönderim arasındaki gecikmeyi ve API yanıtlarını takip edin. İlk gönderimden en az 72 saat sonra Events Manager’daki kalite göstergesini ve Diagnostics bölümünü kontrol edin. Sonra Meta’dan dışa aktardığınız kredi paylarını ve değerlerini, kendi modelinizin aynı tarih aralığındaki kampanya sonuçlarıyla karşılaştırın. Böylece rapordaki bir farkın eksik gönderimden kaynaklanıp kaynaklanmadığını kampanyayı başlatmadan araştırabilirsiniz. [Meta veri doğrulama rehberi](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution/#validate-your-data)

## Events Manager üzerinden erişim nasıl kontrol edilir?

Events Manager’da \`Purchase\` event’lerini alan veri setini seçin. **Settings** sekmesinde **Custom Attribution Source** bölümünü arayın. Meta’nın doğrudan entegrasyon rehberi oluşturma yolunu **Create → Create Custom Attribution Source → Direct Integration** olarak gösteriyor. Kaynak oluşturulduktan sonra veri setinin **Overview** ekranında durumunu takip edebilirsiniz. [Events Manager ekranı](https://www.jonloomer.com/qvt/custom-attribution-setup/) · [Meta kurulum rehberi](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution/#events-manager-setup)

Meta, ilk kaliteli event’lerden sonra eğitimin iki haftaya kadar sürebileceğini belirtiyor. Kampanya kurulumuna geçmeden önce kaynakta **Ready to Use** durumunu ve Ads Manager’da ilgili reklam setinde **Custom** seçeneğini kontrol edin. İlk testte standart attribution kullanan bir kontrol grubuyla karşılaştırma yapın ve iki grubu da kendi ölçüm sisteminizde aynı metrikle değerlendirin. [Meta kaynak durumları](https://developers.facebook.com/documentation/ads-commerce/conversions-api/guides/append-attribution/#custom-attribution-source-cas-lifecycle-widget) · [Triple Whale test rehberi](https://kb.triplewhale.com/en/articles/16302115-quick-start-guide-set-up-meta-custom-attribution-attribution-passback)

Sizin veri setinizde **Custom Attribution Source** görünüyor mu? Görünüyorsa kaynak hâlâ **In Training** aşamasında mı, yoksa **Ready to Use** durumuna geçti mi? 👇
  `,
};
