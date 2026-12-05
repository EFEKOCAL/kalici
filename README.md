# Öğrenme uygulaması

Kısa oturumlarla ders çalıştıran, kanıta dayalı öğrenme yöntemleri üzerine kurulu bir uygulama. Derse bağımsız bir motor ve her ders için elle hazırlanan içerikten oluşur. Açılışta ders seçilir, dersten haritaya geçilir. İlk içerik: İşletim Sistemleri (BLM3003), Bölüm 1, Harita 1.

## Yöntemler

- **Geri çağırma pratiği:** Her etkileşim bir hatırlama denemesidir.
- **Aralıklı tekrar:** Her kavramın kendi hafıza durumu vardır. Kavram, hatırlama ihtimali %85'e düştüğünde tekrar gelir (`js/srs.js`).
- **Ön tahmin:** Her yeni kavram zorunlu bir tahminle açılır, öğretim tahminden sonra gelir.
- **Karıştırma:** Yeni kavramlar ile tekrarlar karışık sırayla sorulur.
- **Ardışık yeniden öğrenme:** Yanlış yapılan soru oturumun sonunda yeniden gelir, doğru cevaplanana kadar (en fazla iki kez). Sonraki oturumlarda kavram yeniden çalışılır.
- **Güven puanı:** Cevap "Eminim / Sanırım / Tahmin" ile verilir. Emin olunan hatalar özel olarak vurgulanır, tahminle bilinen cevaplar hafızayı daha az güçlendirir.
- **Ön düzenleyici harita:** Oturum, açılacak kavramları merak sorularıyla göstererek başlar.

## Çalıştırma

İçerik `fetch` ile yüklendiği için bir yerel sunucu gerekir:

```
python -m http.server 5190
```

Ardından tarayıcıda `http://localhost:5190` adresini aç.

Yeni içerik eklendikten sonra denetle:

```
node tools/check.mjs
```

## Yapı

```
index.html, style.css
js/srs.js        aralıklı tekrar (sadeleştirilmiş FSRS)
js/app.js        ders menüsü, harita, oturum akışı, soru ekranları
js/visuals.js    etkileşimli görseller
content/courses.json              dersler ve haritaları (menü buradan kurulur)
content/SCHEMA.md                 içerik biçimi
content/<ders>/chNN/harita-N.json  ders içeriği
tools/check.mjs                   içerik denetleyicisi
```

İlerleme şimdilik tarayıcıda (`localStorage`, harita başına) tutulur. Her deneme ileride veritabanına taşınacak bir kayıt olarak (`log`) saklanır.
