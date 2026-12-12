# Panduan Hosting

Situs ini **statis**: hanya berisi file HTML, CSS, JavaScript, gambar, dan model 3D
(`.glb`). Situs tidak memerlukan server aplikasi, database, maupun login, sehingga
dapat dipasang di layanan hosting statis apa pun.

## Isi yang diunggah

Unggah **isi folder `site/`** (bukan folder `site` itu sendiri). Setelah diunggah,
`index.html` harus berada di akar situs atau subfolder yang dituju:

```
index.html
safety.html, mesin-gergaji.html, ..., cnc-lab.html, boss.html, arena.html, klasemen.html (18 halaman)
assets/   (css, js, models, img, fonts)
vendor/   (pustaka Three.js r170 dan r128 untuk CNC Lab)
```

- Ukuran total ±7,2 MB (±100 file). Model 3D 85–650 KB per mesin.
- Semua alamat bersifat relatif, jadi situs juga berjalan di subfolder
  (mis. `https://domain-anda/teknologi-manufaktur/`).
- Paket siap unggah: `dist/teknologi-manufaktur-site.zip`. Ekstrak lalu unggah isinya,
  atau unggah ZIP bila hosting mendukung ekstraksi otomatis.

## Syarat hosting

| Syarat | Keterangan |
|---|---|
| HTTPS | Disarankan, dan diperlukan untuk mode layar penuh di beberapa browser. |
| File `.js` disajikan sebagai JavaScript | Wajib (`text/javascript`). Situs memakai ES module, yang akan ditolak browser bila tipe filenya salah. Hampir semua hosting sudah benar. |
| File `.glb` dapat diunduh | Tipe `model/gltf-binary` atau `application/octet-stream` keduanya berfungsi. Pastikan ekstensi `.glb` tidak diblokir. |
| Struktur folder dipertahankan | Jangan meratakan folder `assets/` dan `vendor/`. |

Situs **tidak memerlukan internet tambahan** (tanpa CDN). Three.js sudah disertakan
di `vendor/`.

## Langkah umum

1. Ekstrak `teknologi-manufaktur-site.zip`.
2. Buka panel hosting dan pilih unggah folder/file (atau gunakan FTP/File Manager).
3. Unggah seluruh isi hasil ekstrak ke folder tujuan.
4. Buka alamat situs, lalu lakukan pemeriksaan di bawah.

### Pilihan hosting gratis lain (bila diperlukan)

- **Netlify Drop**: seret folder hasil ekstrak ke halaman *app.netlify.com/drop*.
- **Cloudflare Pages** atau **Vercel**: buat proyek baru, unggah folder, tanpa perintah build.
- **GitHub Pages**: repositori harus publik (atau memakai paket berbayar). Isi `site/`
  perlu diletakkan di root atau folder `docs/` cabang yang dipublikasikan.

## Pemeriksaan setelah diunggah

- [ ] Beranda tampil lengkap dengan 12 gambar kartu mesin.
- [ ] Setiap halaman memuat model 3D. Bilah "Memuat model 3D…" hilang.
- [ ] Tombol animasi berjalan, dan panel program G-code muncul di halaman CNC.
- [ ] Kuis dan latihan jangka sorong/mikrometer dapat dijawab.
- [ ] Dicoba di HP: model dapat diputar dengan jari dan menu dapat digeser.

Bila model tidak muncul, buka *Developer Tools → Console* (F12) di browser:

- `404` pada file `.glb` atau `.js`: ada file yang tidak terunggah atau nama foldernya berubah.
- Pesan *MIME type* atau *module script*: hosting menyajikan `.js` dengan tipe yang salah.
  Hubungi penyedia hosting.

## Memperbarui situs

Setelah mengedit teks (`site/assets/js/data/*.js`) atau model (`site/assets/models/*.glb`),
unggah ulang file yang berubah saja. Bila browser masih menampilkan versi lama, tekan
**Ctrl+F5** (atau hapus cache) untuk memuat ulang.
