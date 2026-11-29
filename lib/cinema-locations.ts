export const cinemasByCity = {
  Jakarta: ["PLAZA SENAYAN XXI", "GANDARIA CITY XXI"],
  Bandung: ["CIWALK XXI", "PARIS VAN JAVA XXI"],
  Surabaya: ["TUNJUNGAN PLAZA XXI", "PAKUWON MALL XXI"],
  Yogyakarta: ["AMBARRUKMO PLAZA XXI", "JOGJA CITY MALL XXI"],
  Semarang: ["PARAGON XXI", "DP MALL XXI"],
  Medan: ["SUN PLAZA XXI", "CENTRE POINT XXI"],
} as const;

export type CinemaCity = keyof typeof cinemasByCity;

export function isCinemaCity(value: string): value is CinemaCity {
  return value in cinemasByCity;
}

export function getCityForCinema(cinema: string): CinemaCity | undefined {
  return (Object.entries(cinemasByCity) as [CinemaCity, readonly string[]][])
    .find(([, cinemas]) => cinemas.includes(cinema))?.[0];
}
