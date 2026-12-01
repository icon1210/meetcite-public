import { exportFilename } from "@/lib/api";

describe("exportFilename", () => {
  it("uses the UTF-8 name so Yoruba titles keep their letters", () => {
    const header =
      "attachment; filename=\"Ipade Ojo Aje - minutes.pdf\"; filename*=UTF-8''%C3%8Cp%C3%A0d%C3%A9%20%E1%BB%8Cj%E1%BB%8D%CC%81%20Aj%C3%A9%20-%20minutes.pdf";
    expect(exportFilename(header, "pdf")).toBe("Ìpàdé Ọjọ́ Ajé - minutes.pdf");
  });

  it("falls back to the plain name, then to a default", () => {
    expect(exportFilename('attachment; filename="Weekly sync - minutes.txt"', "txt")).toBe("Weekly sync - minutes.txt");
    expect(exportFilename("attachment; filename*=UTF-8''%E0%A4%A", "docx")).toBe("minutes.docx");
    expect(exportFilename("", "docx")).toBe("minutes.docx");
  });
});
