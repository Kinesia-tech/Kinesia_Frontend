export const text = (form: FormData, key: string) =>
  String(form.get(key) ?? "").trim()
export const date = (value: string) =>
  new Date(value).toLocaleDateString("es-CO", { dateStyle: "medium" })
