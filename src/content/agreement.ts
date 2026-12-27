import type { ProposalLocale } from '@/features/proposals/types';

/**
 * The agreement that follows a proposal, used until someone changes it in Admin → Documents → Templates and terms.
 * The Indonesian text always applies (Law 24/2009, article 31); a client abroad gets the English one with it.
 * {…} is filled in by `agreement.ts`; […] is what we have to fill in ourselves.
 * The data appendix lists what article 14 of PP 33/2026 asks for, the article on contact details what article 43 asks for.
 */
export const defaultAgreement: Record<ProposalLocale, string> = {
  id: `Perjanjian ini dibuat pada {date} antara:

1. **{company}**, beralamat di {address}, diwakili oleh [nama dan jabatan penanda tangan Vanaila] (“Vanaila”); dan
2. **{client}**, beralamat di [alamat klien], diwakili oleh [nama dan jabatan penanda tangan klien] (“Klien”).

## Pasal 1. Pekerjaan

Vanaila mengerjakan: **{title}**.

{scope}

Proposal {proposal} menjadi lampiran perjanjian ini. Jika isinya berbeda, perjanjian ini yang berlaku.

## Pasal 2. Waktu

{timeline}

Jika bahan atau keputusan dari Klien terlambat, jadwal mundur selama keterlambatan itu.

## Pasal 3. Harga dan pembayaran

{price}

Pembayaran dikirim ke rekening berikut:

{accounts}

Rekening ini ditunjuk oleh Vanaila. Pembayaran ke rekening ini, juga jika atas nama orang yang mewakili Vanaila, berlaku sebagai pembayaran kepada Vanaila menurut perjanjian ini. Untuk setiap pembayaran, Vanaila memberikan tanda terima. Rekening hanya berubah jika Vanaila memberitahukannya secara tertulis; pastikan dulu lewat kontak Vanaila yang sudah dikenal.

Jika pembayaran terlambat, Vanaila mengingatkan Klien secara tertulis dan boleh menghentikan pekerjaan sementara sampai pembayaran diterima. Tidak ada denda keterlambatan.

## Pasal 4. Pemeriksaan dan serah terima

Klien memeriksa hasil pekerjaan dalam 7 hari setelah menerimanya dan menulis apa yang belum sesuai dengan Pasal 1. Vanaila memperbaikinya. Jika Klien tidak menjawab, Vanaila mengirim pengingat. Hasil dianggap diterima 7 hari setelah pengingat itu.

## Pasal 5. Hak atas hasil pekerjaan

- Setelah semua pembayaran lunas, Vanaila mengalihkan kepada Klien seluruh hak ekonomi atas hasil yang dibuat khusus untuk Klien. Perjanjian ini adalah perjanjian tertulis menurut Pasal 16 ayat (2) Undang-Undang Nomor 28 Tahun 2014 tentang Hak Cipta. Hak moral tetap pada penciptanya.
- Komponen yang sudah dimiliki Vanaila sebelumnya tetap milik Vanaila. Klien boleh memakainya sebagai bagian dari hasil pekerjaan, tanpa batas waktu dan tanpa biaya tambahan.
- Software sumber terbuka, font, foto, dan layanan pihak lain mengikuti lisensinya masing-masing.
- Bahan dari Klien tetap milik Klien. Klien memastikan bahan itu boleh dipakai.

## Pasal 6. Kerahasiaan

Kedua pihak merahasiakan informasi yang tidak umum tentang pihak lain, selama perjanjian ini dan 2 tahun sesudahnya, kecuali jika hukum mewajibkan untuk membukanya. Kata sandi dan data pribadi tetap dirahasiakan tanpa batas waktu.

## Pasal 7. Data kontak

Vanaila memakai nama, email, nomor telepon, dan jabatan orang yang mewakili Klien untuk menjalankan perjanjian ini: berkomunikasi, menyerahkan hasil, dan menagih. Tanpa data itu Vanaila tidak dapat memenuhi perjanjian ini. Dampaknya bagi orang tersebut terbatas pada komunikasi tentang pekerjaan. Yang menerima data hanya tim Vanaila dan penyedia layanan yang disebut di Kebijakan Privasi vanaila.com, yang juga menjelaskan masa penyimpanannya. Orang tersebut boleh melihat, memperbaiki, menghapus, atau membatasi datanya. Vanaila menjamin pemrosesan dan pemenuhan hak itu sesuai dengan aturan pelindungan data pribadi.

Jika Vanaila menangani data pribadi atas nama Klien, misalnya data pelanggan atau karyawan Klien, Lampiran Data Pribadi berlaku.

## Pasal 8. Portofolio

Vanaila boleh menampilkan hasil yang sudah tayang di portofolionya, tanpa informasi rahasia dan data pribadi. Klien boleh menolaknya secara tertulis kapan saja.

## Pasal 9. Tanggung jawab

Setiap pihak bertanggung jawab atas kerugian langsung yang disebabkan oleh kesalahannya. Di antara para pihak, jumlahnya paling banyak sebesar harga di Pasal 3. Batas ini tidak berlaku untuk kesengajaan, kelalaian berat, dan pelanggaran kerahasiaan atau data pribadi, serta tidak mengurangi hak Klien sebagai konsumen menurut undang-undang.

## Pasal 10. Keadaan memaksa

Pihak yang terhalang oleh kejadian di luar kendalinya, seperti bencana atau gangguan jaringan yang luas, segera memberi tahu pihak lain. Jadwal mundur selama kejadian itu. Jika berlangsung lebih dari 30 hari, setiap pihak boleh mengakhiri perjanjian ini menurut Pasal 11.

## Pasal 11. Pengakhiran dan pengembalian uang

- Setiap pihak boleh mengakhiri perjanjian ini dengan pemberitahuan tertulis 14 hari sebelumnya.
- Jika Klien mengakhirinya sebelum pekerjaan dimulai, Vanaila mengembalikan semua uang yang sudah dibayar, dikurangi biaya pihak lain yang sudah dikeluarkan atas persetujuan Klien dan dapat dibuktikan.
- Jika Klien mengakhirinya setelah pekerjaan dimulai, Klien membayar bagian yang sudah dikerjakan. Vanaila menunjukkan perhitungannya, menyerahkan bagian itu, dan mengembalikan sisanya.
- Jika Vanaila mengakhirinya tanpa kesalahan Klien, Vanaila mengembalikan uang untuk semua yang belum diserahkan.
- Jika salah satu pihak melanggar perjanjian ini dan tidak memperbaikinya dalam 14 hari setelah ditegur secara tertulis, pihak lain boleh mengakhirinya saat itu juga.
- Uang dikembalikan dalam 14 hari setelah perjanjian berakhir. Untuk pengakhiran menurut pasal ini, para pihak mengesampingkan syarat putusan pengadilan dalam Pasal 1266 KUHPerdata.

## Pasal 12. Hukum dan sengketa

Perjanjian ini tunduk pada hukum Republik Indonesia. Para pihak menyelesaikan sengketa dengan musyawarah lebih dulu, paling lama 30 hari. Jika tidak berhasil, sengketa dibawa ke Pengadilan Negeri {court}. Klien yang merupakan konsumen tetap boleh memilih jalan yang diberikan undang-undang, seperti BPSK atau pengadilan di tempat tinggalnya.

## Pasal 13. Penutup

- Perubahan hanya berlaku jika disetujui secara tertulis oleh kedua pihak.
- {language}
- Perjanjian ini ditandatangani dalam dua rangkap yang sama kuatnya, atau secara elektronik. Setiap rangkap dibubuhi meterai Rp10.000.

## Lampiran Data Pribadi

[Hapus lampiran ini jika Vanaila tidak menangani data pribadi atas nama Klien. Jika menangani, isi bagian yang kosong lalu hapus kalimat ini.]

- **Cakupan:** Vanaila adalah prosesor dan Klien adalah pengendali. Vanaila memproses data hanya untuk pekerjaan di Pasal 1 dan hanya atas perintah tertulis Klien.
- **Cara:** disimpan, ditampilkan, dicadangkan, dan dihapus di dalam sistem yang dibuat atau dijalankan untuk Klien.
- **Jenis dan tujuan pemrosesan:** [misalnya menyimpan pesanan agar Klien dapat mengirim barang].
- **Jenis data:** [misalnya nama, alamat, nomor telepon].
- **Orang yang datanya diproses:** [misalnya pelanggan Klien].
- **Jangka waktu:** selama perjanjian ini. Setelah itu Vanaila menyerahkan atau menghapus data dalam 30 hari, sesuai pilihan Klien.
- **Kewajiban Vanaila:** menjaga keamanan data, membatasi akses, membantu Klien memenuhi permintaan pemilik data, dan memberi tahu Klien tentang kebocoran secepatnya, paling lambat 24 jam setelah mengetahuinya.
- **Kewajiban Klien:** memiliki dasar hukum untuk memproses data dan memberi tahu pemilik data.
- **Pengawasan:** Vanaila mencatat pemrosesan. Klien boleh meminta catatan itu dan memeriksanya dengan pemberitahuan 14 hari sebelumnya.
- **Prosesor lain:** [nama penyedia hosting dan database, serta negara servernya]. Klien menyetujuinya dengan menandatangani perjanjian ini. Penyedia baru hanya dipakai setelah Klien setuju secara tertulis.
- **Sengketa:** diselesaikan menurut Pasal 12.
- **Narahubung bersama:** [nama, email, dan nomor telepon].`,

  en: `This agreement is made on {date} between:

1. **{company}**, at {address}, represented by [name and position of the person signing for Vanaila] (“Vanaila”); and
2. **{client}**, at [client address], represented by [name and position of the person signing for the client] (“the Client”).

## Article 1. The work

Vanaila does the following work: **{title}**.

{scope}

Proposal {proposal} is an appendix to this agreement. Where they differ, this agreement applies.

## Article 2. Time

{timeline}

If material or decisions from the Client are late, the schedule moves by the same time.

## Article 3. Price and payment

{price}

Payments go to this account:

{accounts}

Vanaila has chosen this account. A payment to it, also when it is in the name of a person who represents Vanaila, counts as a payment to Vanaila under this agreement. Vanaila gives a receipt for every payment. The account only changes if Vanaila says so in writing; check this first through a contact of Vanaila that is already known.

If a payment is late, Vanaila reminds the Client in writing and may pause the work until the payment arrives. There is no late fee.

## Article 4. Checking and handover

The Client checks the work within 7 days after receiving it and writes down what does not match Article 1. Vanaila corrects it. If the Client does not answer, Vanaila sends a reminder. The work counts as accepted 7 days after that reminder.

## Article 5. Rights to the work

- Once everything is paid, Vanaila transfers to the Client all economic rights to what was made specially for the Client. This agreement is the written agreement meant in Article 16(2) of Law No. 28 of 2014 on Copyright. Moral rights stay with the author.
- Components Vanaila already had stay with Vanaila. The Client may use them as part of the work, without a time limit and at no extra cost.
- Open source software, fonts, photos and services of others follow their own licences.
- Material from the Client stays with the Client. The Client makes sure it may be used.

## Article 6. Confidentiality

Both parties keep information about the other that is not public confidential, during this agreement and for 2 years after it, unless the law requires them to disclose it. Passwords and personal data stay confidential without a time limit.

## Article 7. Contact details

Vanaila uses the name, email, telephone number and position of the people who represent the Client to carry out this agreement: to communicate, deliver the work and send invoices. Without these details Vanaila cannot fulfil this agreement. The effect on these people is limited to communication about the work. Only Vanaila’s team and the providers named in the Privacy Policy on vanaila.com receive the details; that policy also says how long they are kept. These people may see, correct, delete or restrict their data. Vanaila guarantees that it handles the data and these rights according to the rules on personal data protection.

If Vanaila handles personal data on behalf of the Client, for example of the Client’s customers or employees, the Personal Data Appendix applies.

## Article 8. Portfolio

Vanaila may show work that is live in its portfolio, without confidential information and personal data. The Client may refuse this in writing at any time.

## Article 9. Liability

Each party is responsible for direct loss caused by its own fault. Between the parties the amount is at most the price in Article 3. This limit does not apply to intent, gross negligence and breaches of confidentiality or personal data, and does not reduce the rights the Client has as a consumer by law.

## Article 10. Events beyond control

A party that is held up by an event beyond its control, such as a disaster or a large network failure, tells the other party at once. The schedule moves by the length of the event. If it lasts more than 30 days, each party may end this agreement under Article 11.

## Article 11. Ending the agreement and refunds

- Each party may end this agreement with 14 days’ written notice.
- If the Client ends it before the work starts, Vanaila returns everything paid, less costs of others that were made with the Client’s approval and can be proven.
- If the Client ends it after the work has started, the Client pays for the part that is done. Vanaila shows the calculation, hands over that part and returns the rest.
- If Vanaila ends it without fault of the Client, Vanaila returns the money for everything not yet delivered.
- If a party breaks this agreement and does not put it right within 14 days after a written warning, the other party may end it immediately.
- Money is returned within 14 days after the agreement ends. For ending under this article, the parties set aside the requirement of a court decision in Article 1266 of the Indonesian Civil Code.

## Article 12. Law and disputes

This agreement is governed by the law of the Republic of Indonesia. The parties first try to settle a dispute together, for at most 30 days. If that fails, it goes to the District Court (Pengadilan Negeri) of {court}. A Client who is a consumer may still choose the ways the law gives, such as the consumer dispute body or the court where they live.

## Article 13. Final terms

- Changes only apply if both parties agree in writing.
- {language}
- This agreement is signed in two copies of equal force, or electronically. Each copy carries a stamp duty of Rp10,000.

## Personal Data Appendix

[Delete this appendix if Vanaila does not handle personal data on behalf of the Client. If it does, fill in the blanks and delete this sentence.]

- **Scope:** Vanaila is the processor and the Client is the controller. Vanaila processes data only for the work in Article 1 and only on the Client’s written instructions.
- **How:** stored, shown, backed up and deleted within the system built or run for the Client.
- **Kind and purpose of processing:** [for example storing orders so the Client can deliver goods].
- **Kinds of data:** [for example names, addresses, telephone numbers].
- **People whose data is processed:** [for example customers of the Client].
- **Period:** during this agreement. After it, Vanaila hands over or deletes the data within 30 days, as the Client chooses.
- **Vanaila’s duties:** keep the data safe, limit access, help the Client answer requests of the people concerned, and tell the Client about a leak as soon as possible, at the latest 24 hours after discovering it.
- **The Client’s duties:** have a legal ground for processing the data, and inform the people concerned.
- **Supervision:** Vanaila keeps a record of the processing. The Client may ask for it and inspect it with 14 days’ notice.
- **Other processors:** [names of the hosting and database providers, and the countries of their servers]. The Client approves them by signing this agreement. A new provider is only used after the Client agrees in writing.
- **Disputes:** settled under Article 12.
- **Joint contact:** [name, email and telephone number].`
};
