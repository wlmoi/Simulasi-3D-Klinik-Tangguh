export const CLINIC_SOURCE = 'https://jdih.kemkes.go.id/storage/documents/pdfs/2025permenkes011.pdf';
export const JKN_DOCUMENTS_SOURCE = 'https://jdih.kemkes.go.id/storage/documents/pdfs/2021permenkes007.pdf#page=4';
export const JKN_SELECTION_SOURCE = 'https://jdih.kemkes.go.id/storage/documents/pdfs/2015permenkes099.pdf#page=6';
export const JKN_CONTRACT_SOURCE = 'https://peraturan.bpk.go.id/Download/254897/Perpres%20Nomor%2082%20Tahun%202018.pdf#page=51';

export const BPJS_CHECKS = [
  { title: ['Izin dan bangunan', 'Licensing and building'], note: ['Verifikasi legalitas dan izin operasional, PBG dan SLF, denah berskala, dokumen lingkungan dan kontrak limbah B3.', 'Verify operating license, building approvals, scaled plans, environmental documents and medical waste contract.'], href: CLINIC_SOURCE + '#page=80' },
  { title: ['Tenaga dan jejaring', 'Staff and service network'], note: ['Cek STR, SIP tenaga dan SIPA bila ada, NPWP, SOP, pernyataan patuh JKN serta perjanjian jejaring bila dibutuhkan.', 'Verify staff credentials and permits, pharmacy permit if applicable, tax ID, procedures, JKN statement and network agreements as needed.'], href: JKN_DOCUMENTS_SOURCE },
  { title: ['Akreditasi dan kredensialing', 'Accreditation and credentialing'], note: ['Sertifikat akreditasi dan hasil seleksi BPJS atas SDM, sarana, lingkup layanan dan komitmen. Minta daftar bukti dari BPJS setempat.', 'Obtain an accreditation certificate and pass BPJS assessment of staffing, premises, services and commitments. Request the current branch checklist.'], href: JKN_SELECTION_SOURCE },
  { title: ['Perjanjian dan aktivasi', 'Contract and activation'], note: ['Perlu PKS tertulis dan konfirmasi aktif sebagai FKTP. Pendapatan BPJS belum diasumsikan aktif.', 'Require a signed agreement and confirmation of active primary care provider status. BPJS revenue is not assumed active.'], href: JKN_CONTRACT_SOURCE },
] as const;
