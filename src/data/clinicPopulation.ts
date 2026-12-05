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
