# Instagram Carousel Generator

Konuya göre hazırlanan yapılandırılmış içerikten, `1080x1350` boyutunda numaralı Instagram carousel görselleri üretir. Kapak için yön ve ifadeye uygun poz, ara sayfalarda Pexels görselleri, son sayfada profil fotoğrafı ve CTA kullanılır.

## Kurulum

```bash
npm install
cp .env.example .env
```

`.env` içinde `PEXELS_API_KEY` tanımlanmalıdır. Telegram gönderimi kullanılacaksa `TELEGRAM_BOT_TOKEN` ve `TELEGRAM_CHAT_ID` de eklenir.

## Carousel üretme

```bash
npm run generate -- --input examples/ai-time.json
```

Pexels kullanmadan yalnızca şablonu kontrol etmek için:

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
