export const apiErrorMessages = {
  connection: "Nie udało się połączyć z API.",
  default: "Wystąpił błąd API.",
  byStatus: {
    400: "Dane formularza są nieprawidłowe.",
    401: "Nieprawidłowa sesja lub dane logowania.",
    403: "Nie masz uprawnień do tej operacji.",
    409: "Konto z tym adresem email już istnieje.",
  },
} as const;
