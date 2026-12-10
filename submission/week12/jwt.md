# Jawaban Pertanyaan JWT - Week 12

## Question 1: Mengapa JWT lebih baik daripada session-based authentication?

JWT bersifat stateless. Semua informasi yang dibutuhkan (username, waktu terbit,
waktu kedaluwarsa) ada di dalam token yang ditandatangani, sehingga server tidak
perlu menyimpan data sesi. Dampaknya:
- Server lebih ringan karena tidak menyimpan session untuk setiap pengguna.
- Mudah di-scale ke banyak server tanpa session sharing atau session store terpusat.
- Cocok untuk REST API dan frontend-backend yang terpisah (beda origin), karena
  token dikirim lewat header Authorization.

Catatan: JWT tidak selalu lebih baik. Kekurangannya, token sulit dicabut sebelum
kedaluwarsa, sedangkan session bisa langsung dihapus di server. Jadi JWT lebih
cocok untuk API stateless, bukan solusi terbaik untuk semua kasus.

## Question 2: Mengapa secret key harus disimpan di environment variable, bukan di application.properties?

File application.properties berada di dalam repository dan ikut di-commit ke Git,
sehingga secret bisa dibaca siapa pun yang punya akses repository dan tetap
tersimpan di riwayat commit walaupun kemudian dihapus. Siapa pun yang tahu secret
dapat membuat token palsu yang dianggap valid oleh server. Dengan environment
variable, secret terpisah dari kode, bisa berbeda untuk tiap lingkungan
(development/production), dan bisa diganti tanpa mengubah kode. Di
application.properties cukup ditulis placeholder ${JWT_SECRET}.

## Question 3: Mengapa JwtAuthenticationFilter harus berjalan sebelum UsernamePasswordAuthenticationFilter?

Spring Security memproses request lewat rangkaian filter yang berurutan. Filter
JWT bertugas membaca token dan menyimpan identitas pengguna ke SecurityContext.
Hal ini harus terjadi sebelum Spring Security memeriksa apakah request sudah
terautentikasi untuk /api/products/**. Dengan addFilterBefore(...,
UsernamePasswordAuthenticationFilter.class), filter JWT ditempatkan di awal
rangkaian autentikasi, sehingga identitas dari token sudah siap saat pengecekan
akses dilakukan. Jika identitas belum terisi pada saat itu, request dengan token
valid pun akan ditolak dengan 401.

## Question 4: Mengapa endpoint /api/auth/** harus public, sedangkan /api/products/** harus authenticated?

/api/auth/** berisi endpoint login. Saat login, pengguna belum memiliki token.
Jika endpoint ini wajib authenticated, pengguna tidak akan pernah bisa
mendapatkan token. Sebaliknya, /api/products/** mengakses dan mengubah data
aplikasi (GET, POST, PUT, DELETE), sehingga hanya pengguna yang sudah
membuktikan identitas lewat token valid yang boleh mengaksesnya.

## Question 5: Mengapa token yang sudah dikirim dari browser masih valid setelah logout di frontend?

Karena JWT bersifat stateless, server tidak menyimpan daftar token aktif. Logout
di frontend hanya menghapus token dari localStorage browser. Server tidak diberi
tahu dan tidak mencabut apa pun. Token tetap memiliki signature dan masa berlaku
yang valid, sehingga jika sudah disalin (misalnya ke Postman), token itu tetap
bisa dipakai sampai kedaluwarsa (24 jam pada lab ini). Untuk benar-benar mencabut
token dibutuhkan mekanisme tambahan di server, seperti blacklist token, masa
berlaku yang singkat, atau refresh token.