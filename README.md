# Instagram Carousel Generator

Konuya göre hazırlanan yapılandırılmış içerikten, `1080x1350` boyutunda numaralı Instagram carousel görselleri üretir. Header, güçlü tipografik kapak ve CTA sayfası marka bütünlüğünü korur; ara sayfalar içeriğe göre fotoğraf, yerel görsel, karşılaştırma, kart, süreç, metrik, tablo veya diyagram düzenine geçebilir.

## Kurulum

```bash
npm install
cp .env.example .env
```

Pexels görseli kullanılacaksa `.env` içinde `PEXELS_API_KEY` tanımlanmalıdır. Tamamen grafik tabanlı veya yerel asset kullanan carousel'ler anahtar olmadan da üretilebilir. Telegram gönderimi kullanılacaksa `TELEGRAM_BOT_TOKEN` ve `TELEGRAM_CHAT_ID` de eklenir.

## Carousel üretme

```bash
npm run generate -- --input examples/ai-time.json
```

Pexels kullanmadan şablonu kontrol etmek için:

```bash
npm run generate -- --input examples/ai-time.json --offline
```

Çıktılar `output/<konu>/` altında oluşur:

- `1.png`, `2.png`, ...
- `caption.txt`
- `credits.json`
- `manifest.json`
- `preview.png`
- Gerekirse `warnings.txt`

## Yeni konu iş akışı

1. Kullanıcı yalnızca konuyu söyler.
2. Konu için `examples/` veya geçici çalışma klasörü altında manifest hazırlanır.
3. Manifest doğrulandıktan sonra üretici çalıştırılır.
4. `preview.png` ile seri birlikte kontrol edilir.
5. Numaralı PNG dosyaları ve `caption.txt` teslim edilir.

İçerik manifestindeki başlık ve metin sınırları, slayt üzerinde taşma oluşmasını engellemek için şema düzeyinde doğrulanır.

## Esnek ara sayfalar

Her ara sayfada `layout` alanı seçilebilir:

- `photo`: Başlık, metin ve Pexels ya da yerel görsel.
- `visual`: Tam sayfaya yakın tek görsel; başlık ve metin isteğe bağlıdır.
- `statement`: Büyük tipografili tek fikir.
- `cards`: İki ila altı bilgi kartı.
- `comparison`: İki sütunlu karşılaştırma; tam iki `items` kaydı ister.
- `steps`: Numaralı süreç veya kontrol listesi.
- `stats`: Büyük değerlerden oluşan metrik kartları.
- `chart`: Kullanıcının ilettiği sayısal verilerden yatay bar grafik; her öğede `amount` değeri 0–100 arasındadır.
- `table`: İki veya üç kolonlu tablo.
- `diagram`: Merkez ve çevresindeki dört bileşenden oluşan ilişki görseli.

`pexelsQuery` yalnızca stok fotoğraf gerektiğinde yazılır. Kullanıcının gönderdiği logo, ekran görüntüsü veya grafik gibi bir dosya için proje köküne göre `assetPath` verilir:

```json
{
  "layout": "visual",
  "assetPath": "assets/musteri-grafigi.png"
}
```

Logo ve banner gibi tamamı görünmesi gereken görsellerde `"assetFit": "contain"`, alanı tamamen doldurması gereken fotoğraflarda varsayılan `"cover"` kullanılabilir.

Karşılaştırma ve diğer yapılandırılmış sayfalar `items` kullanır:

```json
{
  "layout": "comparison",
  "title": "İki yaklaşım arasındaki fark",
  "items": [
    { "title": "Eski yöntem", "body": "Kısa açıklama", "value": "YAPMA" },
    { "title": "Yeni yöntem", "body": "Kısa açıklama", "value": "BUNU YAP", "accent": true }
  ]
}
```

## Telegram'a gönderme

```bash
npm run telegram -- --dir output/yapay-zeka-ile-zaman-kazan
```

PNG dosyaları kalite kaybı olmaması için Telegram'a belge olarak ve sayfa sırasıyla gönderilir. Açıklama metni en son ayrı bir mesaj olarak iletilir.

## Kontroller

```bash
npm run typecheck
npm test
npm run verify -- --dir output/yapay-zeka-ile-zaman-kazan
```

Pexels sonuçları `cache/pexels/` altında saklanır. API anahtarı, önbellek ve üretilen çıktılar Git'e dahil edilmez.

Nunito fontunun kullanılan statik ağırlıkları `assets/fonts/` altında tutulur. Fontun SIL Open Font License metni aynı klasördeki `OFL.txt` dosyasındadır.
