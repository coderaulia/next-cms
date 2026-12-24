import { priceInMillions, servicePricesMillion } from '@/config/offers';
import { defineCopy } from '@/i18n/pageCopy';

const ai = servicePricesMillion['service-ai-for-business'];

// systems follows the order of the install commands in VanailaChatPageView.
export const vanailaChatCopy = defineCopy({
  en: {
    seo: {
      title: 'VanailaChat | Private AI workspace for Ollama and Linux',
      description:
        'Free, open-source AI chat for Linux. Run local models with Ollama or add cloud LLMs, keep projects apart and review AI coding changes before they land.'
    },
    download: 'Download VanailaChat',
    hero: {
      title: 'AI that can stay on your computer.',
      accent: 'Private by choice.',
      text: 'Sort AI conversations by project and run free models without sending your work to the cloud.',
      price: 'Free and open source',
      alt: 'A VanailaChat project with its conversations, memory, instructions and linked folder'
    },
    route: {
      heading: 'You decide where your words go.',
      lead: 'Choose how you want to run it and see what that means for your privacy and your bill.',
      label: 'Where should the AI run?',
      messages: 'Your messages',
      fee: 'Monthly fee',
      need: 'You need',
      offline: 'Without internet',
      routes: [
        {
          label: 'On my own computer',
          messages: 'Stay on your computer',
          fee: 'None',
          need: 'Ollama and one model, such as Llama, Qwen or Mistral',
          offline: 'Works, once the model is on your computer'
        },
        {
          label: 'With a cloud model',
          messages: 'Go to the AI provider you choose',
          fee: 'Set by the provider',
          need: 'Your own key for OpenAI, Claude or OpenRouter',
          offline: 'Does not work'
        },
        {
          label: 'A bit of both',
          messages: 'Leave your computer only when you pick a cloud model',
          fee: 'None for local models',
          need: 'Ollama, plus a key for each cloud provider',
          offline: 'Works with your local models'
        }
      ]
    },
    projects: {
      heading: 'One client, one workspace.',
      lead: 'Stop scrolling through a single long list of chats. Give each client or project its own space, and it remembers what you told it last time.',
      alt: 'VanailaChat workspaces list, each with its own chats and memory',
      keeps: [
        { title: 'Its own chats', text: 'Client work and private questions stay apart.' },
        { title: 'Its own instructions', text: 'Set the tone and rules once for each project.' },
        { title: 'Its own memory', text: 'Useful context comes back when you need it.' }
      ]
    },
    code: {
      heading: 'It asks before it touches your code.',
      lead: 'Link a project folder and let an AI agent help with the coding. You see each change and decide what stays.',
      asks: [
        { title: 'Approve every action.', text: 'Say yes or no before the agent runs a tool.' },
        { title: 'Read the changes line by line.', text: 'Old and new code sit side by side.' },
        { title: 'Lock it to read-only.', text: 'Research a codebase with no accidental edits.' },
        { title: 'Work on a safe branch.', text: 'Make one in a click before you start.' }
      ]
    },
    install: {
      heading: 'What does your computer run?',
      label: 'Choose your system',
      systems: [
        {
          label: 'Ubuntu, Debian or Mint',
          title: 'Get the .deb file',
          text: 'Download it, open a terminal in the same folder and run this:',
          cta: 'Download the .deb'
        },
        {
          label: 'Fedora or openSUSE',
          title: 'Get the .rpm file',
          text: 'Download it, open a terminal in the same folder and run this:',
          cta: 'Download the .rpm'
        },
        {
          label: 'Arch or Manjaro',
          title: 'Install it from the AUR',
          text: 'Nothing to download first. Open a terminal and run this:',
          cta: 'Open the GitHub page'
        },
        {
          label: 'Another Linux',
          title: 'Get the AppImage',
          text: 'Download it, open a terminal in the same folder and run this:',
          cta: 'Download the AppImage'
        },
        {
          label: 'Windows',
          title: 'Run the web version',
          text: 'Download the source code from GitHub, open a terminal in its folder and run this:',
          cta: 'Open the GitHub page'
        },
        {
          label: 'Mac',
          title: 'Run the web version',
          text: 'Download the source code from GitHub, open a terminal in its folder and run this:',
          cta: 'Open the GitHub page'
        }
      ]
    },
    team: {
      heading: 'Want private AI for your whole team?',
      lead: "Tell us what your people ask all day and which files they need. We'll build the tool around that, with a fixed quote before work starts.",
      price: `AI for business from ${priceInMillions.en(ai)}`,
      cta: 'Ask about a team version',
      more: 'See AI for business',
      message: 'Hi Vanaila, we want a private AI tool for our team. We would use it for: '
    },
    faq: [
      {
        question: 'Does it work on Windows and Mac?',
        answer: 'Yes, as a web app that you start from the source code. The installable desktop app is for Linux.'
      },
      {
        question: 'Which cloud models can I add?',
        answer: "OpenAI, Claude and the models on OpenRouter. Your messages then go to the provider you pick, on that provider's terms and prices."
      },
      {
        question: 'Where are my chats saved?',
        answer: 'On your own computer. If you add a cloud model, the messages you send it also go to that provider.'
      }
    ],
    codeQuestion: { question: 'Can I check the code?', before: 'Yes. The', link: 'full source is on GitHub' },
    closing: { title: 'Keep the next question to yourself.', note: 'Free, from our GitHub page.' }
  },
  id: {
    seo: {
      title: 'VanailaChat | Ruang Kerja AI Privat untuk Ollama dan Linux',
      description:
        'Chat AI gratis dan open source untuk Linux. Jalankan model lokal dengan Ollama atau tambahkan model cloud, pisahkan tiap proyek, dan periksa perubahan kode dari AI.'
    },
    download: 'Unduh VanailaChat',
    hero: {
      title: 'AI yang bisa tetap di komputer Anda.',
      accent: 'Privat sesuai pilihan Anda.',
      text: 'Kelompokkan percakapan AI per proyek dan jalankan model gratis tanpa mengirim pekerjaan Anda ke cloud.',
      price: 'Gratis dan open source',
      alt: 'Proyek VanailaChat dengan percakapan, memori, instruksi, dan folder yang terhubung'
    },
    route: {
      heading: 'Anda yang menentukan ke mana tulisan Anda pergi.',
      lead: 'Pilih cara menjalankannya, lalu lihat artinya bagi privasi dan tagihan Anda.',
      label: 'AI-nya berjalan di mana?',
      messages: 'Pesan Anda',
      fee: 'Biaya bulanan',
      need: 'Yang dibutuhkan',
      offline: 'Tanpa internet',
      routes: [
        {
          label: 'Di komputer saya sendiri',
          messages: 'Tetap di komputer Anda',
          fee: 'Tidak ada',
          need: 'Ollama dan satu model, misalnya Llama, Qwen, atau Mistral',
          offline: 'Tetap jalan, setelah modelnya ada di komputer Anda'
        },
        {
          label: 'Dengan model cloud',
          messages: 'Dikirim ke penyedia AI pilihan Anda',
          fee: 'Ditentukan penyedianya',
          need: 'Kunci API Anda sendiri untuk OpenAI, Claude, atau OpenRouter',
          offline: 'Tidak bisa'
        },
        {
          label: 'Gabungan keduanya',
          messages: 'Keluar dari komputer hanya saat Anda memilih model cloud',
          fee: 'Tidak ada untuk model lokal',
          need: 'Ollama, ditambah kunci API untuk tiap penyedia cloud',
          offline: 'Tetap jalan dengan model lokal'
        }
      ]
    },
    projects: {
      heading: 'Satu klien, satu ruang kerja.',
      lead: 'Tidak perlu lagi menggulir satu daftar chat yang panjang. Beri setiap klien atau proyek ruangnya sendiri, dan ia ingat apa yang Anda sampaikan sebelumnya.',
      alt: 'Daftar ruang kerja VanailaChat, masing-masing dengan chat dan memorinya sendiri',
      keeps: [
        { title: 'Chat sendiri', text: 'Pekerjaan klien dan pertanyaan pribadi tetap terpisah.' },
        { title: 'Instruksi sendiri', text: 'Atur gaya bahasa dan aturannya sekali untuk tiap proyek.' },
        { title: 'Memori sendiri', text: 'Konteks yang berguna muncul lagi saat dibutuhkan.' }
      ]
    },
    code: {
      heading: 'Bertanya dulu sebelum menyentuh kode Anda.',
      lead: 'Hubungkan folder proyek dan biarkan agen AI membantu menulis kode. Anda melihat setiap perubahan dan memutuskan mana yang dipakai.',
      asks: [
        { title: 'Setujui setiap tindakan.', text: 'Jawab ya atau tidak sebelum agen menjalankan sesuatu.' },
        { title: 'Baca perubahannya baris demi baris.', text: 'Kode lama dan baru tampil berdampingan.' },
        { title: 'Kunci ke mode baca saja.', text: 'Pelajari kode tanpa takut ada yang berubah.' },
        { title: 'Kerja di branch yang aman.', text: 'Buat dengan sekali klik sebelum mulai.' }
      ]
    },
    install: {
      heading: 'Komputer Anda pakai sistem apa?',
      label: 'Pilih sistem Anda',
      systems: [
        {
          label: 'Ubuntu, Debian, atau Mint',
          title: 'Ambil file .deb',
          text: 'Unduh filenya, buka terminal di folder yang sama, lalu jalankan ini:',
          cta: 'Unduh .deb'
        },
        {
          label: 'Fedora atau openSUSE',
          title: 'Ambil file .rpm',
          text: 'Unduh filenya, buka terminal di folder yang sama, lalu jalankan ini:',
          cta: 'Unduh .rpm'
        },
        {
          label: 'Arch atau Manjaro',
          title: 'Pasang dari AUR',
          text: 'Tidak perlu mengunduh apa pun dulu. Buka terminal, lalu jalankan ini:',
          cta: 'Buka halaman GitHub'
        },
        {
          label: 'Linux lainnya',
          title: 'Ambil AppImage',
          text: 'Unduh filenya, buka terminal di folder yang sama, lalu jalankan ini:',
          cta: 'Unduh AppImage'
        },
        {
          label: 'Windows',
          title: 'Jalankan versi web',
          text: 'Unduh kode sumbernya dari GitHub, buka terminal di foldernya, lalu jalankan ini:',
          cta: 'Buka halaman GitHub'
        },
        {
          label: 'Mac',
          title: 'Jalankan versi web',
          text: 'Unduh kode sumbernya dari GitHub, buka terminal di foldernya, lalu jalankan ini:',
          cta: 'Buka halaman GitHub'
        }
      ]
    },
    team: {
      heading: 'Mau AI privat untuk seluruh tim?',
      lead: 'Ceritakan apa yang sering ditanyakan tim Anda dan file apa yang mereka butuhkan. Kami buatkan aplikasinya, dengan harga pasti sebelum pekerjaan dimulai.',
      price: `AI untuk bisnis mulai ${priceInMillions.id(ai)}`,
      cta: 'Tanya versi untuk tim',
      more: 'Lihat AI untuk bisnis',
      message: 'Halo Vanaila, kami mau aplikasi AI privat untuk tim kami. Akan kami pakai untuk: '
    },
    faq: [
      {
        question: 'Apakah bisa di Windows dan Mac?',
        answer: 'Bisa, sebagai aplikasi web yang Anda jalankan dari kode sumber. Aplikasi desktop yang bisa dipasang tersedia untuk Linux.'
      },
      {
        question: 'Model cloud apa saja yang bisa ditambahkan?',
        answer: 'OpenAI, Claude, dan model di OpenRouter. Pesan Anda lalu dikirim ke penyedia yang Anda pilih, dengan ketentuan dan harga mereka.'
      },
      {
        question: 'Chat saya disimpan di mana?',
        answer: 'Di komputer Anda sendiri. Kalau Anda menambahkan model cloud, pesan yang Anda kirim juga masuk ke penyedia itu.'
      }
    ],
    codeQuestion: { question: 'Bolehkah saya memeriksa kodenya?', before: 'Boleh. Kode sumber', link: 'lengkapnya ada di GitHub' },
    closing: { title: 'Simpan pertanyaan berikutnya untuk Anda sendiri.', note: 'Gratis, dari halaman GitHub kami.' }
  }
});
