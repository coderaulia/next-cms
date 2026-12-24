import { priceInMillions, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const custom = servicePricesMillion['service-custom-business-tools'];

// jobs follows the order of the tools in AtelierPageView.
export const studioCopy = defineCopy({
  en: {
    seo: {
      title: 'Vanaila Studio | Free PDF, CV and document tools online',
      description:
        'Vanaila Studio puts document, CV, PDF, image, OCR and social post tools in one browser tab. Free to use, nothing to install, no account needed to begin.'
    },
    open: 'Open Studio free',
    hero: {
      title: 'Small office jobs, done in one tab.',
      accent: 'Open it and start.',
      text: 'Write an invoice, tidy up a CV or merge three PDFs. Nothing to install, and no account needed to begin.',
      price: 'Free to use',
      alt: 'Vanaila Studio home page with a CV, a project agreement and a PDF to JPG converter'
    },
    finder: {
      heading: 'What do you need to finish?',
      lead: "Pick the job. We'll point you to the right tool.",
      label: 'Choose your job',
      bring: 'You bring',
      leave: 'You leave with',
      jobs: [
        {
          job: 'Send an invoice or contract',
          text: 'Fill in a ready-made invoice, proposal, service agreement, NDA or project brief. Check the page, then export it.',
          bring: 'Names, prices, terms',
          leave: 'A print-ready PDF'
        },
        {
          job: 'Make a CV',
          text: 'Pick a layout and edit right on the page. The result is a clean CV that hiring software can read too.',
          bring: 'Your work history',
          leave: 'A DOCX or PDF'
        },
        {
          job: 'Design a social post',
          text: 'Turn an idea or a quote into a post, story or carousel. Choose your own colours and type.',
          bring: 'One idea',
          leave: 'PNG images'
        },
        {
          job: 'Merge or split a PDF',
          text: 'Join several PDFs, change the page order, take out single pages or turn pages into images.',
          bring: 'Your PDFs',
          leave: 'A new PDF or images'
        },
        {
          job: 'Shrink or convert images',
          text: 'Make heavy pictures lighter or switch their format. You can do a whole batch in one go.',
          bring: 'WebP, PNG, JPG or SVG',
          leave: 'Lighter images'
        },
        {
          job: 'Copy text out of a scan',
          text: 'Read the words in a photo, receipt or screenshot. Then paste them wherever you need them.',
          bring: 'A photo or scan',
          leave: 'Text you can paste'
        }
      ]
    },
    local: {
      heading: 'Your files stay on your computer.',
      lead: "Many online converters ask you to upload the file first. Studio's PDF, image and scan tools do the work inside your browser, so a signed contract or a receipt is never sent to us.",
      steps: [
        { title: 'Choose a file', text: 'It opens from your own computer, straight into the tab.' },
        { title: 'Your browser does the work', text: 'Merging, converting and reading text all happen on your device.' },
        { title: 'Save the result', text: 'The finished file goes back to your computer, ready to send.' }
      ]
    },
    workspace: {
      alt: 'Studio workspace with agreement, invoice, proposal and receipt templates above the toolkit',
      heading: "Pick up yesterday's draft where you left it.",
      lead: 'The workspace keeps documents, CVs and post designs together. Drafts are saved in your browser, so export the ones you want to keep.'
    },
    faqHeading: 'Before you open it',
    faq: [
      {
        question: 'Is it really free?',
        answer: 'Yes. You can open Studio and use the tools without paying. There is an optional Pro plan if you want more.'
      },
      { question: 'Do I need an account?', answer: 'Not to begin. Open the page, choose a tool and work.' },
      {
        question: 'Can Vanaila read my files?',
        answer: 'Not the ones you use in the PDF, image and scan tools. Your browser processes those files, and they are not uploaded to us.'
      },
      { question: 'Which files can I use?', answer: 'PDFs, plus WebP, PNG, JPG and SVG images. CVs export to DOCX or PDF.' }
    ],
    custom: {
      heading: 'Doing the same job by hand every week?',
      text: 'We can build a tool around your own forms and steps. You get a fixed quote first, and you own the code.',
      price: `Custom tools from ${priceInMillions.en(custom)}`,
      cta: 'Describe it on WhatsApp',
      message: 'Hi Vanaila, we do this job by hand every week: '
    },
    closing: { title: "That file won't fix itself.", note: 'Works in your browser. Nothing to install.' }
  },
  id: {
    seo: {
      title: 'Vanaila Studio | Buat PDF, CV, dan Dokumen Online Gratis',
      description:
        'Vanaila Studio menyatukan alat dokumen, CV, PDF, gambar, OCR, dan konten media sosial di satu tab browser. Gratis, tanpa instalasi, dan bisa mulai tanpa akun.'
    },
    open: 'Buka Studio gratis',
    hero: {
      title: 'Urusan kecil kantor, beres di satu tab.',
      accent: 'Buka dan langsung mulai.',
      text: 'Buat invoice, rapikan CV, atau gabungkan tiga PDF. Tanpa instalasi, dan bisa mulai tanpa akun.',
      price: 'Gratis dipakai',
      alt: 'Halaman depan Vanaila Studio dengan CV, perjanjian proyek, dan pengubah PDF ke JPG'
    },
    finder: {
      heading: 'Apa yang perlu Anda selesaikan?',
      lead: 'Pilih pekerjaannya. Kami tunjukkan alat yang tepat.',
      label: 'Pilih pekerjaan Anda',
      bring: 'Yang Anda siapkan',
      leave: 'Yang Anda dapatkan',
      jobs: [
        {
          job: 'Kirim invoice atau kontrak',
          text: 'Isi invoice, proposal, perjanjian jasa, NDA, atau brief proyek yang sudah siap. Periksa halamannya, lalu ekspor.',
          bring: 'Nama, harga, ketentuan',
          leave: 'PDF siap cetak'
        },
        {
          job: 'Buat CV',
          text: 'Pilih tata letak dan ubah langsung di halamannya. Hasilnya CV rapi yang juga terbaca oleh software rekrutmen.',
          bring: 'Riwayat kerja Anda',
          leave: 'File DOCX atau PDF'
        },
        {
          job: 'Desain konten media sosial',
          text: 'Ubah ide atau kutipan menjadi post, story, atau carousel. Warna dan hurufnya bebas Anda pilih.',
          bring: 'Satu ide',
          leave: 'Gambar PNG'
        },
        {
          job: 'Gabung atau pisah PDF',
          text: 'Satukan beberapa PDF, ubah urutan halaman, ambil halaman tertentu, atau ubah halaman menjadi gambar.',
          bring: 'File PDF Anda',
          leave: 'PDF baru atau gambar'
        },
        {
          job: 'Kecilkan atau ubah format gambar',
          text: 'Ringankan gambar yang besar atau ganti formatnya. Bisa banyak gambar sekaligus.',
          bring: 'WebP, PNG, JPG, atau SVG',
          leave: 'Gambar yang lebih ringan'
        },
        {
          job: 'Salin teks dari hasil scan',
          text: 'Baca tulisan di foto, struk, atau tangkapan layar. Lalu tempel di mana pun Anda perlukan.',
          bring: 'Foto atau hasil scan',
          leave: 'Teks yang siap ditempel'
        }
      ]
    },
    local: {
      heading: 'File Anda tetap di komputer Anda.',
      lead: 'Banyak konverter online meminta Anda mengunggah file dulu. Alat PDF, gambar, dan scan di Studio bekerja di dalam browser Anda, jadi kontrak atau struk Anda tidak pernah dikirim ke kami.',
      steps: [
        { title: 'Pilih file', text: 'File dibuka dari komputer Anda sendiri, langsung ke tab.' },
        { title: 'Browser Anda yang bekerja', text: 'Menggabung, mengubah format, dan membaca teks semuanya terjadi di perangkat Anda.' },
        { title: 'Simpan hasilnya', text: 'File yang sudah jadi kembali ke komputer Anda, siap dikirim.' }
      ]
    },
    workspace: {
      alt: 'Ruang kerja Studio dengan template perjanjian, invoice, proposal, dan kuitansi di atas kumpulan alat',
      heading: 'Lanjutkan draf kemarin dari titik terakhir.',
      lead: 'Dokumen, CV, dan desain konten tersimpan bersama di ruang kerja. Draf disimpan di browser Anda, jadi ekspor yang ingin Anda simpan.'
    },
    faqHeading: 'Sebelum Anda membukanya',
    faq: [
      {
        question: 'Benar-benar gratis?',
        answer: 'Ya. Anda bisa membuka Studio dan memakai alatnya tanpa membayar. Ada paket Pro opsional kalau butuh lebih.'
      },
      { question: 'Apakah perlu akun?', answer: 'Tidak untuk mulai. Buka halamannya, pilih alat, lalu bekerja.' },
      {
        question: 'Bisakah Vanaila membaca file saya?',
        answer: 'Tidak untuk file di alat PDF, gambar, dan scan. File itu diproses oleh browser Anda dan tidak diunggah ke kami.'
      },
      { question: 'File apa saja yang bisa dipakai?', answer: 'PDF, serta gambar WebP, PNG, JPG, dan SVG. CV diekspor ke DOCX atau PDF.' }
    ],
    custom: {
      heading: 'Mengerjakan hal yang sama secara manual tiap minggu?',
      text: 'Kami bisa membuat aplikasi sesuai formulir dan langkah kerja Anda. Harganya pasti di awal, dan kodenya milik Anda.',
      price: `Aplikasi khusus mulai ${priceInMillions.id(custom)}`,
      cta: 'Ceritakan lewat WhatsApp',
      message: 'Halo Vanaila, setiap minggu kami mengerjakan ini secara manual: '
    },
    closing: { title: 'File itu tidak akan beres sendiri.', note: 'Berjalan di browser Anda. Tanpa instalasi.' }
  }
});
