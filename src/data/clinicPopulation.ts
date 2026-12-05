// BPS Kabupaten Pelalawan, Kecamatan Kerumutan Dalam Angka 2024, Table 3.1.
export const PANGKALAN_PANDUK_POPULATION = {
  residents: 2787,
  year: 2023,
  publicationYear: 2024,
  table: '3.1',
  source: 'https://pelalawankab.bps.go.id/id/publication/2024/09/26/20be227598f9f3ea30a57798/kecamatan-kerumutan-dalam-angka-2024.html',
} as const;

export function formatVillagePopulation(language: 'id' | 'en') {
  return new Intl.NumberFormat(language === 'id' ? 'id-ID' : 'en-GB').format(PANGKALAN_PANDUK_POPULATION.residents);
}

// BPS Kerumutan Dalam Angka 2024, Tables 1.3 and 3.1 (2023 data).
// Haversine distances from Pangkalan Panduk village office; not road distances.
export const KERUMUTAN_STUDY_ROWS = [
  { name: 'Pangkalan Panduk', population: 2787, km: 0.00 },
  { name: 'Tanjung Air Hitam', population: 1294, km: 6.36 },
  { name: 'Banjar Panjang', population: 2817, km: 9.12 },
  { name: 'Bukit Lembah Subur', population: 5705, km: 11.26 },
  { name: 'Beringin Makmur', population: 3616, km: 11.48 },
  { name: 'Pematang Tinggi', population: 1685, km: 12.78 },
  { name: 'Kelurahan Kerumutan', population: 1863, km: 16.57 },
  { name: 'Mak Teduh', population: 2349, km: 16.95 },
  { name: 'Pangkalan Tampoi', population: 2995, km: 17.10 },
  { name: 'Lipai Bulan', population: 500, km: 18.79 },
] as const;

export const KERUMUTAN_STUDY_TOTALS = {
  within10: KERUMUTAN_STUDY_ROWS.filter((row) => row.km <= 10).reduce((total, row) => total + row.population, 0),
  within15: KERUMUTAN_STUDY_ROWS.filter((row) => row.km <= 15).reduce((total, row) => total + row.population, 0),
  byVillage: KERUMUTAN_STUDY_ROWS.reduce((total, row) => total + row.population, 0),
};
