import type { BilingualText } from '@/types/clinic';

type RoomId = 'wait' | 'triage' | 'consult1' | 'consult2' | 'treat';
type Step = { title: BilingualText; detail: BilingualText; rooms: readonly RoomId[] };

export const CANVA_PATIENT_PATHS = {
  routine: [
    { title: { id: 'Skrining', en: 'Initial screening' }, detail: { id: 'Petugas menilai awal di pintu masuk. Reservasi tidak menentukan prioritas klinis.', en: 'Staff screen at the entrance. Booking does not determine clinical priority.' }, rooms: ['triage'] },
    { title: { id: 'Registrasi dibantu', en: 'Assisted registration' }, detail: { id: 'Pasien boleh datang langsung. Petugas membantu pendaftaran dan mengarahkan ke ruang tunggu berfiltrasi.', en: 'Walk-ins are welcome. Staff assist with registration and direct the patient to filtered waiting.' }, rooms: ['wait'] },
    { title: { id: 'Konsultasi dan RME', en: 'Consultation and record' }, detail: { id: 'Dokter memeriksa pasien. Petugas mencatat pelayanan di rekam medis elektronik dan menjelaskan tindak lanjut.', en: 'The clinician assesses the patient. Staff document the encounter and explain follow-up.' }, rooms: ['consult1', 'consult2'] },
  ],
  alert: [
    { title: { id: 'Triase saat siaga', en: 'Alert-mode triage' }, detail: { id: 'Keluhan sesak dinilai untuk menentukan kegawatan. Administrasi tidak menunda penanganan kasus gawat.', en: 'Breathing symptoms are assessed for urgency. Registration does not delay emergency care.' }, rooms: ['triage'] },
    { title: { id: 'Ruang tindakan', en: 'Treatment room' }, detail: { id: 'Tim menangani dan menstabilkan sesuai kompetensi. Pasien stabil menunggu pada area terlindung sesuai arahan petugas.', en: 'The team treats and stabilizes within scope. Stable patients use protected waiting as directed by staff.' }, rooms: ['treat'] },
    { title: { id: 'Koordinasi rujukan', en: 'Referral coordination' }, detail: { id: 'Jika di luar kemampuan klinik, hubungi fasilitas tujuan dan koordinasikan penjemputan dengan mitra. Rute transfer belum divalidasi.', en: 'If beyond clinic capability, contact the receiving facility and coordinate partner pickup. The transfer route is not yet validated.' }, rooms: ['treat'] },
  ],
  kia: [
    { title: { id: 'Rencanakan alur KIA sehat', en: 'Plan a separate well-visit path' }, detail: { id: 'Wawancara menyarankan pemisahan alur KIA sehat dan pasien sakit. Tidak ada ruang atau pintu khusus KIA yang ditetapkan di denah konsep ini.', en: 'The interview recommends separating well maternal and child visits from sick patients. This concept does not designate a dedicated door or room.' }, rooms: [] },
  ],
} satisfies Record<string, readonly Step[]>;
